from django.db.models import Count, Avg, Max
from django.db.models.functions import TruncMonth
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from experiences.models import Experience
from wishlist.models import Wishlist


class DashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        experiences = Experience.objects.filter(
            user=request.user
        )

        # Basic statistics
        total_outings = experiences.count()

        unique_places = experiences.values(
            'place'
        ).distinct().count()

        cities_explored = experiences.values(
            'place__city'
        ).distinct().count()

        average_rating = experiences.aggregate(
            average=Avg('rating')
        )['average']

        highest_rating = experiences.aggregate(
            highest=Max('rating')
        )['highest']

        public_experiences = experiences.filter(
            is_public=True
        ).count()

        wishlist_count = Wishlist.objects.filter(
            user=request.user
        ).count()

        # Favourite categories
        favourite_categories = experiences.values(
            'place__category__name'
        ).annotate(
            visits=Count('id')
        ).order_by('-visits')

        # Most visited places
        most_visited_places = experiences.values(
            'place__id',
            'place__name'
        ).annotate(
            visits=Count('id')
        ).order_by('-visits')[:5]

        # Monthly outings
        monthly_outings = experiences.annotate(
            month=TruncMonth('visit_date')
        ).values('month').annotate(
            visits=Count('id')
        ).order_by('month')

        return Response({
            'total_outings': total_outings,
            'unique_places': unique_places,
            'cities_explored': cities_explored,
            'average_rating': round(average_rating, 2)
                if average_rating is not None else None,
            'highest_rating': highest_rating,
            'public_experiences': public_experiences,
            'wishlist_count': wishlist_count,
            'favourite_categories': list(favourite_categories),
            'most_visited_places': list(most_visited_places),
            'monthly_outings': list(monthly_outings)
        })