from fastapi_app.tasks.celery_app import celery_app


@celery_app.task
def run_weekly_reconciliation():
    return {"status": "weekly_reconciliation_triggered"}


@celery_app.task
def generate_weekly_report():
    return {"status": "weekly_report_triggered"}
