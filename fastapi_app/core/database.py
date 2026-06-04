from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from fastapi_app.config import settings

engine = create_async_engine(settings.database_url, echo=False)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    from fastapi_app.modules.invoice.models import Invoice, Expense, User  # noqa
    from fastapi_app.modules.finance.models import DataSource, Transaction, Reconciliation, ReconciliationMatch, Report  # noqa
    from fastapi_app.modules.contract.models import Contract, Approval  # noqa
    from fastapi_app.modules.im_bot.models import Notification, AuditLog  # noqa
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    # Seed demo user
    from fastapi_app.core.security import hash_password
    import uuid
    demo_id = uuid.UUID("00000000-0000-0000-0000-000000000001")
    async with async_session() as session:
        from sqlalchemy import select
        existing = await session.execute(select(User).where(User.id == demo_id))
        if not existing.scalar_one_or_none():
            demo = User(
                id=demo_id,
                email="demo@autoai.local",
                name="Demo User",
                hashed_password=hash_password("demo123"),
                role="admin",
                department="Engineering",
            )
            session.add(demo)
            await session.commit()
            print("Demo user seeded.")