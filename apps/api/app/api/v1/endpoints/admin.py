from datetime import datetime, timezone
from time import perf_counter
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.dependencies import get_current_admin
from app.core.config import settings
from app.core.database import get_db
from app.models.user import User
from app.models.workout import ExerciseLog, WorkoutSession
from app.schemas.admin import AdminOverviewResponse, ServiceHealth, SystemMetrics

router = APIRouter(
    prefix="/admin", tags=["Platform & Admin"], dependencies=[Depends(get_current_admin)]
)


@router.get("/overview", response_model=AdminOverviewResponse)
async def get_admin_overview(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminOverviewResponse:
    now = datetime.now(timezone.utc)
    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0)

    def live_sessions(column):
        return select(column).where(WorkoutSession.deleted_at.is_(None))

    started = perf_counter()
    users = await db.scalar(select(func.count(User.id)).where(User.deleted_at.is_(None)))
    latency_ms = round((perf_counter() - started) * 1000, 1)

    sessions_today = await db.scalar(
        live_sessions(func.count(WorkoutSession.id)).where(WorkoutSession.created_at >= midnight)
    )
    calories = await db.scalar(live_sessions(func.sum(WorkoutSession.calories_burned)))
    logs = select(func.count(ExerciseLog.id), func.avg(ExerciseLog.form_accuracy)).join(
        WorkoutSession, ExerciseLog.session_id == WorkoutSession.id
    )
    sets, accuracy = (await db.execute(logs.where(WorkoutSession.deleted_at.is_(None)))).one()

    metrics = SystemMetrics(
        total_users_registered=users or 0,
        sessions_started_today=sessions_today or 0,
        total_workout_sets_logged=sets,
        total_estimated_calories_burned=calories or 0.0,
        average_form_accuracy_percent=None if accuracy is None else round(accuracy * 100, 1),
    )

    # Only the database is measured here, so it is the only service reported.
    services = [
        ServiceHealth(
            service="PostgreSQL",
            status="operational",
            latency_ms=latency_ms,
            last_checked=now,
        )
    ]

    return AdminOverviewResponse(
        system_metrics=metrics,
        subsystem_health=services,
        platform_version=settings.VERSION,
        environment=settings.ENVIRONMENT,
        generated_at=now,
    )
