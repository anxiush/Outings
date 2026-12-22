from django.db.models import Count, Avg
from django.db.models.functions import TruncMonth, TruncDay
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

from experiences.models import Experience


class RewindView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Get year and month from query parameters
        year = request.query_params.get(
            'year', timezone.localdate().year
        )
        month = request.query_params.get('month')

        # Validate year
        try:
            year = int(year)

            if not 1 <= year <= 9999:
                raise ValueError

        except (ValueError, TypeError):
            raise ValidationError({
                'year': 'Enter a valid year.'
            })

        # Validate month
        if month is not None:
            try:
                month = int(month)

                if not 1 <= month <= 12:
                    raise ValueError

            except (ValueError, TypeError):
                raise ValidationError({
                    'month': 'Month must be between 1 and 12.'
                })

        # Filter experiences by user and year
        experiences = Experience.objects.filter(
            user=request.user,
            visit_date__year=year
        )

        # Apply month filter if provided
        if month is not None:
            experiences = experiences.filter(
                visit_date__month=month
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

        five_star_experiences = experiences.filter(
            rating=5
        ).count()

        # Favourite category
        favourite_category = experiences.values(
            'place__category__name'
        ).annotate(
            visits=Count('id')
        ).order_by(
            '-visits', 'place__category__name'
        ).first()

        # Most visited place
        most_visited_place = experiences.values(
            'place__id',
            'place__name'
        ).annotate(
            visits=Count('id')
        ).order_by(
            '-visits', 'place__id'
        ).first()

        # Highest rated experience
        best_experience = experiences.order_by(
            '-rating', '-visit_date', '-id'
        ).values(
            'id',
            'title',
            'place__name',
            'rating',
            'review',
            'visit_date'
        ).first()

        # Activity timeline
        if month is not None:
            timeline = experiences.annotate(
                period=TruncDay('visit_date')
            )
        else:
            timeline = experiences.annotate(
                period=TruncMonth('visit_date')
            )

        timeline = timeline.values(
            'period'
        ).annotate(
            visits=Count('id')
        ).order_by('period')

        return Response({
            'rewind_type': 'monthly' if month else 'yearly',
            'year': year,
            'month': month,
            'total_outings': total_outings,
            'unique_places': unique_places,
            'cities_explored': cities_explored,
            'average_rating': round(average_rating, 2)
                if average_rating is not None else None,
            'five_star_experiences': five_star_experiences,
            'favourite_category': favourite_category,
            'most_visited_place': most_visited_place,
            'best_experience': best_experience,
            'timeline': list(timeline)
        })