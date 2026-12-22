from django.shortcuts import render

# Create your views here.
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import Experience
from .serializers import ExperienceSerializer




class ExperienceListCreateView(generics.ListCreateAPIView):

    serializer_class = ExperienceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Experience.objects.filter(
            user=self.request.user
        ).order_by('-visit_date', '-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ExperienceDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = ExperienceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Experience.objects.filter(
            user=self.request.user
        )

class PublicExperienceListView(generics.ListAPIView):

    serializer_class = ExperienceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Experience.objects.filter(
            is_public=True
        ).exclude(
            user=self.request.user
        ).order_by('-created_at')


# ========================================
# PUBLIC EXPERIENCE DETAIL
# ========================================

class PublicExperienceDetailView(generics.RetrieveAPIView):

    serializer_class = ExperienceSerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Experience.objects.filter(
            is_public=True
        ).select_related(
            "user",
            "place",
            "place__category"
        )