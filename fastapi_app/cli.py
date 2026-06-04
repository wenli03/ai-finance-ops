import click
import asyncio
from fastapi_app.core.database import init_db


@click.group()
def cli():
    pass


@cli.command()
def init_db_cmd():
    """Create all database tables."""
    asyncio.run(init_db())
    print("Database initialized.")


@cli.command()
def test_ai():
    """Test AI connectivity."""
    from fastapi_app.core.ai_engine import ai_engine
    r = ai_engine.detect_intent("check invoice status")
    print(f"AI result: {r}")


if __name__ == "__main__":
    cli()
