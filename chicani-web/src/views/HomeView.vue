<!-- [SECCIÓN] Página principal (Home) -->
<template>
  <div>
    <NavBar :transparent="true" />
    <main>
      <HeroCarousel />
      <WelcomeCard />
      <FeaturedExperience />
      <ExperienceTypes />
      <VisitPlanner />
      <NextEvents />
      <LatestNews />
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./HomeView.ts"></script>
