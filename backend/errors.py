"""One error type for the whole API.

Routes raise ApiError(message, status) and the handler in backend/__init__.py
turns it into a JSON reply such as  {"error": "..."}  with the right HTTP status.
"""


class ApiError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status
