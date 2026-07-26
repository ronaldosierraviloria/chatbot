import time
from collections import defaultdict

class StatsService:
    def __init__(self):
        self.request_count = 0
        self.response_times = []
        self.requests_by_hour = defaultdict(int)
        self.orders_count = 0

    def record_request(self, response_time):
        self.request_count += 1
        self.response_times.append(response_time)
        current_hour = time.strftime("%H:00")
        self.requests_by_hour[current_hour] += 1

    def record_order(self):
        self.orders_count += 1

    def get_stats(self):
        avg_response_time = 0
        if self.response_times:
            avg_response_time = round(sum(self.response_times) / len(self.response_times), 2)

        return {
            "request_count": self.request_count,
            "avg_response_time": avg_response_time,
            "orders_count": self.orders_count,
            "total_response_times": len(self.response_times)
        }

    def get_requests_by_hour(self):
        return dict(self.requests_by_hour)

stats_service = StatsService()
