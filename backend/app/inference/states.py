from dataclasses import dataclass


@dataclass(frozen=True)
class BrazilState:
    uf: str
    name: str
    region: str
    col: int  # Tile cartogram grid col (0..6)
    row: int  # Tile cartogram grid row (0..6)


BRAZIL_STATES: list[BrazilState] = [
    # North
    BrazilState("RR", "Roraima", "North", 1, 0),
    BrazilState("AP", "Amapa", "North", 3, 0),
    BrazilState("AM", "Amazonas", "North", 1, 1),
    BrazilState("PA", "Para", "North", 2, 1),
    BrazilState("AC", "Acre", "North", 0, 2),
    BrazilState("RO", "Rondonia", "North", 1, 2),
    BrazilState("TO", "Tocantins", "North", 3, 2),
    # Northeast
    BrazilState("MA", "Maranhao", "Northeast", 3, 1),
    BrazilState("PI", "Piaui", "Northeast", 4, 1),
    BrazilState("CE", "Ceara", "Northeast", 5, 1),
    BrazilState("RN", "Rio Grande do Norte", "Northeast", 6, 1),
    BrazilState("PB", "Paraiba", "Northeast", 6, 2),
    BrazilState("PE", "Pernambuco", "Northeast", 5, 2),
    BrazilState("AL", "Alagoas", "Northeast", 6, 3),
    BrazilState("SE", "Sergipe", "Northeast", 5, 3),
    BrazilState("BA", "Bahia", "Northeast", 4, 2),
    # Center-West
    BrazilState("MT", "Mato Grosso", "Center-West", 2, 2),
    BrazilState("GO", "Goias", "Center-West", 3, 3),
    BrazilState("DF", "Distrito Federal", "Center-West", 4, 3),
    BrazilState("MS", "Mato Grosso do Sul", "Center-West", 2, 3),
    # Southeast
    BrazilState("MG", "Minas Gerais", "Southeast", 4, 4),
    BrazilState("ES", "Espirito Santo", "Southeast", 5, 4),
    BrazilState("SP", "Sao Paulo", "Southeast", 3, 4),
    BrazilState("RJ", "Rio de Janeiro", "Southeast", 4, 5),
    # South
    BrazilState("PR", "Parana", "South", 2, 4),
    BrazilState("SC", "Santa Catarina", "South", 2, 5),
    BrazilState("RS", "Rio Grande do Sul", "South", 2, 6),
]

VALID_UF_CODES: set[str] = {s.uf for s in BRAZIL_STATES}
STATE_BY_UF: dict[str, BrazilState] = {s.uf: s for s in BRAZIL_STATES}


def list_states_payload() -> list[dict]:
    return [
        {
            "uf": s.uf,
            "name": s.name,
            "region": s.region,
            "col": s.col,
            "row": s.row,
        }
        for s in BRAZIL_STATES
    ]
