// @ts-nocheck
import type { Component } from 'vue'
import { widgetNames } from './names'
import BrewFirst30Days from './BrewFirst30Days.vue'
import CheckupHowWorks from './CheckupHowWorks.vue'
import CheckupOverviewTabs from './CheckupOverviewTabs.vue'
import CheckupProblemsAccordion from './CheckupProblemsAccordion.vue'
import CoffeeGlossaryTabs from './CoffeeGlossaryTabs.vue'
import DeepProcedure from './DeepProcedure.vue'
import DialogTables from './DialogTables.vue'
import GrowthIndexMethod from './GrowthIndexMethod.vue'
import GrowthPotentialMethod from './GrowthPotentialMethod.vue'
import IndexGuide from './IndexGuide.vue'
import IndexPlans from './IndexPlans.vue'
import IndexSMR from './IndexSMR.vue'
import IndexSMRTest from './IndexSMR_test.vue'
import PayAsYouGo from './PayAsYouGo.vue'
import PrepTwoCards from './PrepTwoCards.vue'
import PriceCalculator from './PriceCalculator.vue'
import RadarApproach from './RadarApproach.vue'
import RadarHowItWorks from './RadarHowItWorks.vue'
import RadarSpecs from './RadarSpecs.vue'
import RadarTestDrive2Cards from './RadarTestDrive2Cards.vue'
import ReviewsWidget from './ReviewsWidget.vue'
import SimulatorTabs from './SimulatorTabs.vue'
import TariffFeaturesCalc from './TariffFeaturesCalc.vue'

export const widgets: Record<string, Component> = {
  BrewFirst30Days,
  CheckupHowWorks,
  CheckupOverviewTabs,
  CheckupProblemsAccordion,
  CoffeeGlossaryTabs,
  DeepProcedure,
  DialogTables,
  GrowthIndexMethod,
  GrowthPotentialMethod,
  IndexGuide,
  IndexPlans,
  IndexSMR,
  IndexSMRTest,
  PayAsYouGo,
  PrepTwoCards,
  PriceCalculator,
  RadarApproach,
  RadarHowItWorks,
  RadarSpecs,
  RadarTestDrive2Cards,
  ReviewsWidget,
  SimulatorTabs,
  TariffFeaturesCalc,
}

if (Object.keys(widgets).some((name) => !widgetNames.has(name))) {
  throw new Error('Список виджетов разошёлся с именами')
}
