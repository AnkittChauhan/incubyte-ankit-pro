def test_health_endpoint_confirms_postgres_connection(client) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
