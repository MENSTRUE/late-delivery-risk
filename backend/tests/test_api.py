from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "ok"
        assert body["model_loaded"] is True
        assert body["feature_count"] == 11


def test_states_endpoint():
    with TestClient(app) as client:
        res = client.get("/api/v1/states")
        assert res.status_code == 200
        body = res.json()
        assert body["count"] == 27


def test_predict_single_valid():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/predict",
            json={
                "item_count": 2,
                "price_total": 240.0,
                "freight_total": 38.5,
                "seller_count": 1,
                "product_count": 2,
                "promise_days": 14,
                "purchase_hour": 15,
                "purchase_weekday": 2,
                "purchase_month": 7,
                "customer_state": "RJ",
            },
        )
        assert res.status_code == 200
        body = res.json()
        assert 0.0 <= body["risk_score"] <= 1.0
        assert body["customer_state"] == "RJ"
        assert abs(body["freight_ratio"] - (38.5 / 278.5)) < 1e-3


def test_predict_rejects_post_checkout_leakage():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/predict",
            json={
                "item_count": 1,
                "price_total": 120.0,
                "freight_total": 18.0,
                "seller_count": 1,
                "product_count": 1,
                "promise_days": 15,
                "purchase_hour": 10,
                "purchase_weekday": 1,
                "purchase_month": 6,
                "customer_state": "SP",
                "order_delivered_customer_date": "2018-07-01",
            },
        )
        assert res.status_code == 422


def test_predict_rejects_invalid_state():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/predict",
            json={
                "item_count": 1,
                "price_total": 120.0,
                "freight_total": 18.0,
                "seller_count": 1,
                "product_count": 1,
                "promise_days": 15,
                "purchase_hour": 10,
                "purchase_weekday": 1,
                "purchase_month": 6,
                "customer_state": "XX",
            },
        )
        assert res.status_code == 422


def test_sensitivity_endpoint():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/predict/sensitivity",
            json={
                "item_count": 1,
                "price_total": 180.0,
                "freight_total": 26.0,
                "seller_count": 1,
                "product_count": 1,
                "promise_days": 18,
                "purchase_hour": 14,
                "purchase_weekday": 3,
                "purchase_month": 7,
                "customer_state": "BA",
            },
        )
        assert res.status_code == 200
        body = res.json()
        assert len(body["promise_curve"]) == 21
        assert len(body["state_radar"]) == 27


def test_triage_sample_and_batch():
    with TestClient(app) as client:
        samp = client.get("/api/v1/triage/sample?capacity_pct=10&limit=30")
        assert samp.status_code == 200
        sbody = samp.json()
        assert 1 <= sbody["total_orders"] <= 30
        assert sbody["capacity_budget_count"] >= 1
        scores = [r["risk_score"] for r in sbody["ranked_orders"]]
        assert scores == sorted(scores, reverse=True)


def test_analytics_overview():
    with TestClient(app) as client:
        res = client.get("/api/v1/analytics/overview")
        assert res.status_code == 200
        body = res.json()
        assert "validation_results" in body
        assert "capacity_metrics" in body
