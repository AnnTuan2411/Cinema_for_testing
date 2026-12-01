"""Import mọi model để SQLAlchemy đăng ký bảng. Chỉ file này biết hết các module."""

from app.modules.bookings.models import Booking, BookingItem, BookingSeat
from app.modules.cinemas.models import Cinema, Room
from app.modules.concessions.models import Combo
from app.modules.memberships.models import MembershipCard
from app.modules.movies.models import Movie
from app.modules.payments.models import Payment
from app.modules.showtimes.models import Showtime
from app.modules.users.models import User

__all__ = [
    "Booking",
    "BookingItem",
    "BookingSeat",
    "Cinema",
    "Combo",
    "MembershipCard",
    "Movie",
    "Payment",
    "Room",
    "Showtime",
    "User",
]
