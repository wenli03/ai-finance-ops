from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    siliconflow_api_key: str = ""
    siliconflow_base_url: str = "https://api.siliconflow.cn/v1"
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    postgres_user: str = "autoai"
    postgres_password: str = "autoai_secret"
    postgres_db: str = "autoai"
    redis_url: str = "redis://localhost:6379/0"
    secret_key: str = "change-me"
    feishu_app_id: str = ""
    feishu_app_secret: str = ""

    @property
    def database_url(self) -> str:
        return (
            f"postgresql+asyncpg://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    model_config = {"env_file": ".env"}


settings = Settings()