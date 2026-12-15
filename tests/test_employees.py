from tests.helpers import add_employee


def test_department_filter_matches_case_insensitive_substrings(client, db_session):
    engineering = add_employee(db_session)
    engineering.department = "Engineering"
    sales = add_employee(db_session)
    sales.department = "Sales"
    db_session.commit()

    for query in ("engi", "ENGI", "neer"):
        response = client.get("/employees", params={"department": query})
        assert response.status_code == 200
        assert [employee["id"] for employee in response.json()["data"]] == [
            engineering.id
        ]
