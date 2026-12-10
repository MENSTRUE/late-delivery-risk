import { useCallback, useEffect, useState } from "react";
import { riskApi } from "../services/api";
import type {
  AnalyticsOverview,
  BrazilStateItem,
  CheckoutOrderRequest,
  HealthResponse,
  OrderRiskResponse,
  SensitivityResponse,
  TriageBatchResponse,
} from "../types/risk";

const INITIAL_ORDER: CheckoutOrderRequest = {
  item_count: 2,
  price_total: 229.9,
  freight_total: 36.4,
  seller_count: 1,
  product_count: 2,
  promise_days: 14,
  purchase_hour: 15,
  purchase_weekday: 2,
  purchase_month: 7,
  customer_state: "RJ",
  order_ref: "SIM-LIVE",
};

export function useRiskConsole() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [states, setStates] = useState<BrazilStateItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);

  const [order, setOrder] = useState<CheckoutOrderRequest>(INITIAL_ORDER);
  const [prediction, setPrediction] = useState<OrderRiskResponse | null>(null);
  const [sensitivity, setSensitivity] = useState<SensitivityResponse | null>(null);

  const [capacityPct, setCapacityPct] = useState<number>(5);
  const [batchOrders, setBatchOrders] = useState<CheckoutOrderRequest[]>([]);
  const [triageResult, setTriageResult] = useState<TriageBatchResponse | null>(null);

  const [loadingInit, setLoadingInit] = useState<boolean>(true);
  const [loadingScore, setLoadingScore] = useState<boolean>(false);
  const [loadingTriage, setLoadingTriage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      setLoadingInit(true);
      setError(null);
      try {
        const [hRes, sRes, aRes, tRes] = await Promise.all([
          riskApi.health(),
          riskApi.states(),
          riskApi.analyticsOverview(),
          riskApi.triageSample(5, 40),
        ]);
        if (!active) return;
        setHealth(hRes);
        setStates(sRes.states);
        setAnalytics(aRes);
        setTriageResult(tRes);
        setBatchOrders(
          tRes.ranked_orders.map((r) => ({
            order_ref: r.order_ref,
            item_count: r.item_count,
            price_total: r.price_total,
            freight_total: r.freight_total,
            seller_count: r.seller_count,
            product_count: r.product_count,
            promise_days: r.promise_days,
            purchase_hour: r.purchase_hour,
            purchase_weekday: r.purchase_weekday,
            purchase_month: r.purchase_month,
            customer_state: r.customer_state,
          }))
        );
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Backend API unreachable");
      } finally {
        if (active) setLoadingInit(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const scoreActiveOrder = useCallback(async () => {
    if (!health?.model_loaded) return;
    setLoadingScore(true);
    setError(null);
    try {
      const [pRes, sensRes] = await Promise.all([
        riskApi.predict(order),
        riskApi.sensitivity(order),
      ]);
      setPrediction(pRes);
      setSensitivity(sensRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scoring request failed");
    } finally {
      setLoadingScore(false);
    }
  }, [health?.model_loaded, order]);

  useEffect(() => {
    const timer = setTimeout(() => {
      scoreActiveOrder();
    }, 130);
    return () => clearTimeout(timer);
  }, [scoreActiveOrder]);

  const reRunTriage = useCallback(
    async (nextCapacity: number, items: CheckoutOrderRequest[]) => {
      if (!health?.model_loaded || items.length === 0) return;
      setLoadingTriage(true);
      setError(null);
      try {
        const res = await riskApi.triageBatch(nextCapacity, items);
        setTriageResult(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Batch triage failed");
      } finally {
        setLoadingTriage(false);
      }
    },
    [health?.model_loaded]
  );

  const updateCapacityPct = (nextPct: number) => {
    setCapacityPct(nextPct);
    if (batchOrders.length > 0) {
      reRunTriage(nextPct, batchOrders);
    }
  };

  const addActiveOrderToQueue = () => {
    const tagged: CheckoutOrderRequest = {
      ...order,
      order_ref: `CUSTOM-${String(batchOrders.length + 1).padStart(3, "0")}`,
    };
    const next = [tagged, ...batchOrders];
    setBatchOrders(next);
    reRunTriage(capacityPct, next);
  };

  const reloadSampleShift = async () => {
    if (!health?.model_loaded) return;
    setLoadingTriage(true);
    setError(null);
    try {
      const res = await riskApi.triageSample(capacityPct, 40);
      setTriageResult(res);
      setBatchOrders(
        res.ranked_orders.map((r) => ({
          order_ref: r.order_ref,
          item_count: r.item_count,
          price_total: r.price_total,
          freight_total: r.freight_total,
          seller_count: r.seller_count,
          product_count: r.product_count,
          promise_days: r.promise_days,
          purchase_hour: r.purchase_hour,
          purchase_weekday: r.purchase_weekday,
          purchase_month: r.purchase_month,
          customer_state: r.customer_state,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shift sample");
    } finally {
      setLoadingTriage(false);
    }
  };

  const updateOrderField = <K extends keyof CheckoutOrderRequest>(
    key: K,
    value: CheckoutOrderRequest[K]
  ) => {
    setOrder((prev) => ({ ...prev, [key]: value }));
  };

  return {
    health,
    states,
    analytics,
    order,
    setOrder,
    updateOrderField,
    prediction,
    sensitivity,
    capacityPct,
    updateCapacityPct,
    triageResult,
    loadingInit,
    loadingScore,
    loadingTriage,
    error,
    addActiveOrderToQueue,
    reloadSampleShift,
  };
}
