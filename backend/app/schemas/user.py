from enum import StrEnum


class UserRole(StrEnum):
    worker = "worker"
    supervisor = "supervisor"
    admin = "admin"
