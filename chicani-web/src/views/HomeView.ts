// [SECCIÓN] Lógica de HomeView
import { defineComponent } from 'vue';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import HeroCarousel from '@/components/home/HeroCarousel.vue';
import WelcomeCard from '@/components/home/WelcomeCard.vue';
import FeaturedExperience from '@/components/home/FeaturedExperience.vue';
import ExperienceTypes from '@/components/home/ExperienceTypes.vue';
import VisitPlanner from '@/components/home/VisitPlanner.vue';
import NextEvents from '@/components/home/NextEvents.vue';
import LatestNews from '@/components/home/LatestNews.vue';

export default defineComponent({
  name: 'HomeView',
  components: {
    NavBar,
    FooterBar,
    HeroCarousel,
    WelcomeCard,
    FeaturedExperience,
    ExperienceTypes,
    VisitPlanner,
    NextEvents,
    LatestNews,
  },
});
