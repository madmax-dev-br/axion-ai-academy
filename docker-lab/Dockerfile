FROM python:3.12-slim

WORKDIR /workspace

RUN pip install --no-cache-dir numpy scipy pytest

COPY labs/ /workspace/labs/

CMD ["pytest", "-v", "/workspace/labs/test_course_labs.py"]
