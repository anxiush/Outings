from django.urls import path

from .views import (
    ExperienceListCreateView,
    ExperienceDetailView,
    PublicExperienceListView,
    PublicExperienceDetailView,
)

from .photo_views import (
    ExperiencePhotoListCreateView,
    ExperiencePhotoContentView,
    ExperiencePhotoDeleteView,
)


urlpatterns = [

    # PERSONAL EXPERIENCES

    path(
        "",
        ExperienceListCreateView.as_view(),
        name="experiences",
    ),

    # PUBLIC DISCOVERY

    path(
        "discovery/",
        PublicExperienceListView.as_view(),
        name="discovery",
    ),

    # PUBLIC EXPERIENCE DETAIL

    path(
        "discovery/<int:pk>/",
        PublicExperienceDetailView.as_view(),
        name="public-experience-detail",
    ),

    # PERSONAL EXPERIENCE DETAIL

    path(
        "<int:pk>/",
        ExperienceDetailView.as_view(),
        name="experience-detail",
    ),

    # EXPERIENCE PHOTOGRAPHS

    path(
        "<int:experience_id>/photos/",
        ExperiencePhotoListCreateView.as_view(),
        name="experience-photos",
    ),

    # PHOTOGRAPH CONTENT

    path(
        "photos/<int:photo_id>/image/",
        ExperiencePhotoContentView.as_view(),
        name="experience-photo-content",
    ),

    # DELETE PHOTOGRAPH

    path(
        "photos/<int:photo_id>/",
        ExperiencePhotoDeleteView.as_view(),
        name="experience-photo-delete",
    ),

]