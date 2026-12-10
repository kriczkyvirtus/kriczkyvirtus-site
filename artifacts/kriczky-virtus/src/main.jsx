import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import App from './App.jsx'
import HomeV2 from './HomeV2.jsx'
import ToolsV2 from './ToolsV2.jsx'
import { MediaPage, SpeakingRequestPage, PodcastRequestPage } from './MediaPages.jsx'
import { ValueDriversLanding, TeamLanding, CustomersLanding, SystemsLanding, TwelveCsLanding } from './ToolLanding.jsx'
import ResourcesHub from './ResourcesHub.jsx'
import {
  ValueDriversSiteFlow, ValueDriversWorkshopFlow, ValueDriversSiteNext,
  ValueDriversWorkshopNext, ValueDriversReportRoute,
} from './tools/ValueDriversRoutes.jsx'
import BIB from './tools/BIB.jsx'
import StructuralCapitalV2 from './tools/StructuralCapitalV2.jsx'
import { StructuralCapitalFlow, CustomerCapitalFlow, HumanCapitalFlow } from './tools/CapitalFlows.jsx'
import ConstraintRoadmap from './tools/ConstraintRoadmap.jsx'
import RoadmapSession from './RoadmapSession.jsx'
import BookIntensive from './BookIntensive.jsx'
import PartnerQualify from './PartnerQualify.jsx'
import FreeWorkingSession from './FreeWorkingSession.jsx'
import FreeSessionV2 from './FreeSessionV2.jsx'
import { SalesWorkshopPage, TaxWorkshopPage } from './WorkshopPages.jsx'
import Unsubscribe from './Unsubscribe.jsx'
import ValuationEstimate from './ValuationEstimate.jsx'
import Cohort from './Cohort.jsx'
import Disclosures from './Disclosures.jsx'
import { TermsPage, PrivacyPage } from './LegalPages.jsx'
import CheckIn from './CheckIn.jsx'
import WorkshopPageCream from './WorkshopPageCream.jsx'
import ExecutionDebrief from './ExecutionDebrief.jsx'
import ReinvestHarvestLandingCream from './tools/ReinvestHarvestLandingCream.jsx'
import ReinvestHarvestFlow from './tools/ReinvestHarvestFlow.jsx'
import { ReinvestHarvestThankYouRoute, ReinvestHarvestReportRoute, WorkshopScorecardNextRoute } from './tools/ReinvestHarvestRoutes.jsx'
import TwelveCsFlow from './tools/TwelveCsFlow.jsx'
import './index.css'

const TITLES = {
  '/tools/wmbw':              "Value Drivers — What's My Business Worth?",
  '/tools/wmbw/next':         'Your Value Drivers Results',
  '/workshop-rh/value-drivers': 'Value Drivers — Workshop Pre-work',
  '/workshop-rh/snapshot':      'Profit & Valuation Snapshot — Workshop Pre-work',
  '/workshop-rh/scorecard':     'Reinvest or Harvest Scorecard — Workshop Pre-work',
  '/workshop-rh/scorecard/next': 'Your Scorecard — Workshop Pre-work',
  '/workshop-rh/value-drivers/next': 'Your Value Drivers Results',
  '/tools/bib':               'Business Independence Blueprint',
  '/tools/human-capital':     'Attracting Top Employees',
  '/tools/customer-capital':  'Getting More Valuable Customers',
  '/tools/structural-capital':'Systems to Run Your Business Without You',
  '/constraint-roadmap':      'Constraint Roadmap',
  '/cohort':                  'Virtus Collective — Cohort Program',
  '/tools/reinvest-harvest':  'Reinvest or Harvest — Capital Allocation Scorecard',
  '/reinvest-harvest':        'Reinvest or Harvest — Capital Allocation Scorecard',
  '/reinvest-harvest/start':  'Reinvest or Harvest — Capital Allocation Scorecard',
  '/reinvest-harvest/next':   'Your Reinvest or Harvest Results',
  '/workshop-rh':             'Reinvest or Harvest Workshop — Kriczky Virtus',
  '/home-v2':                 'Kriczky Virtus - Homepage v2 (review)',
  '/tools-v2':                'Free Tools v2 (review) - Kriczky Virtus',
  '/media':                   'Media - Kriczky Virtus',
  '/speaking-request':        'Book Edward Kriczky to Speak - Kriczky Virtus',
  '/free-session-v2':         'Book a Free Working Session - Kriczky Virtus',
  '/workshop-sales':          'The Sales Workshop - Kriczky Virtus',
  '/workshop-tax':            'The Tax Workshop - Kriczky Virtus',
  '/podcast-request':         'Invite Edward Kriczky to Your Podcast - Kriczky Virtus',
  '/tools/value-drivers':     'Value Drivers for Sustainable Growth - Free Tool - Kriczky Virtus',
  '/tools/team':              'Human Capital Deep Dive - Free Tool - Kriczky Virtus',
  '/tools/customers':         'Customer Capital Deep Dive - Free Tool - Kriczky Virtus',
  '/tools/systems':           'Structural Capital Deep Dive - Free Tool - Kriczky Virtus',
  '/tools/12cs':              'The 12 C’s of Recurring Revenue - Free Tool - Kriczky Virtus',
  '/execution-debrief':       'Execution Debrief — Kriczky Virtus',
  '/tools/structural-capital/v2': 'Systems to Run Your Business Without You',
  '/12cs-recurring-revenue':  'The 12 Cs of Recurring Revenue',
  '/terms':                   'Terms and Conditions - Kriczky Virtus',
  '/privacy':                 'Privacy Policy - Kriczky Virtus',
  '/check-in':                'Event Check-In - Kriczky Virtus',
}

/* Unlinked previews and rollbacks stay out of search. */
const NOINDEX = new Set(['/home-v2', '/tools-v2', '/free-session-v2', '/tools/structural-capital/v2', '/workshop-rh/snapshot', '/workshop-rh/scorecard', '/workshop-rh/scorecard/next', '/check-in'])

const DEFAULT_TITLE = 'Build Businesses Worth Owning - Kriczky Virtus'

function TitleManager() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = TITLES[pathname] ?? DEFAULT_TITLE

    let robots = document.querySelector('meta[name="robots"]')
    if (NOINDEX.has(pathname)) {
      if (!robots) {
        robots = document.createElement('meta')
        robots.name = 'robots'
        document.head.appendChild(robots)
      }
      robots.content = 'noindex, nofollow'
    } else {
      robots?.remove()
    }
  }, [pathname])
  return null
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <TitleManager />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/home-v2" element={<HomeV2 />} />  {/* review build: replaces / once approved */}
        <Route path="/tools" element={<ResourcesHub />} />
        <Route path="/tools-v2" element={<ToolsV2 />} />  {/* review build: replaces /tools once approved */}
        <Route path="/media" element={<MediaPage />} />
        <Route path="/speaking-request" element={<SpeakingRequestPage />} />
        <Route path="/podcast-request" element={<PodcastRequestPage />} />
        <Route path="/free-session-v2" element={<FreeSessionV2 />} />
        <Route path="/workshop-sales" element={<SalesWorkshopPage />} />
        <Route path="/workshop-tax" element={<TaxWorkshopPage />} />
        <Route path="/tools/value-drivers" element={<ValueDriversLanding />} />
        <Route path="/tools/team" element={<TeamLanding />} />
        <Route path="/tools/customers" element={<CustomersLanding />} />
        <Route path="/tools/systems" element={<SystemsLanding />} />
        <Route path="/tools/12cs" element={<TwelveCsLanding />} />
        <Route path="/tools/wmbw" element={<ValueDriversSiteFlow />} />
        <Route path="/tools/wmbw/next" element={<ValueDriversSiteNext />} />
        <Route path="/tools/wmbw/r/:token" element={<ValueDriversReportRoute />} />
        <Route path="/workshop-rh/value-drivers" element={<ValueDriversWorkshopFlow />} />
        <Route path="/workshop-rh/value-drivers/next" element={<ValueDriversWorkshopNext />} />
        <Route path="/tools/bib" element={<BIB />} />
        <Route path="/tools/human-capital" element={<HumanCapitalFlow />} />
        <Route path="/tools/human-capital/classic" element={<Navigate to="/tools/human-capital" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/tools/customer-capital" element={<CustomerCapitalFlow />} />
        <Route path="/tools/customer-capital/classic" element={<Navigate to="/tools/customer-capital" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/tools/structural-capital" element={<StructuralCapitalFlow />} />
        <Route path="/tools/structural-capital/classic" element={<Navigate to="/tools/structural-capital" replace />} />  {/* retired 27 Nov 2026 */}
        {/* Diagnostic tools v2 sample (house style) - unlinked and noindex until approved. */}
        <Route path="/tools/structural-capital/v2" element={<StructuralCapitalV2 />} />
        <Route path="/tools/reinvest-harvest" element={<Navigate to="/reinvest-harvest" replace />} />
        {/* The landing page is cream (16 Oct 2026). The old dark page stays at /dark,
            unlinked and noindex, as a one-line rollback; remove it once cream has settled. */}
        <Route path="/reinvest-harvest" element={<ReinvestHarvestLandingCream />} />
        <Route path="/reinvest-harvest/cream" element={<Navigate to="/reinvest-harvest" replace />} />
        <Route path="/reinvest-harvest/dark" element={<Navigate to="/reinvest-harvest" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/reinvest-harvest/start" element={<ReinvestHarvestFlow />} />
        <Route path="/reinvest-harvest/next" element={<ReinvestHarvestThankYouRoute />} />
        <Route path="/partnership" element={<Navigate to="/" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/partnership/workshop" element={<Navigate to="/execution-debrief" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/partnership/collective" element={<Navigate to="/" replace />} />  {/* retired 27 Nov 2026 */}
        {/* The workshop page is cream (14 Oct 2026). The old dark page stays at /dark,
            unlinked and noindex, as a one-line rollback; remove it once cream has settled. */}
        <Route path="/workshop-rh" element={<WorkshopPageCream />} />
        <Route path="/workshop-rh/cream" element={<Navigate to="/workshop-rh" replace />} />
        <Route path="/workshop-rh/dark" element={<Navigate to="/workshop-rh" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/execution-debrief" element={<ExecutionDebrief />} />
        <Route path="/r/:token" element={<ReinvestHarvestReportRoute />} />
        <Route path="/12cs-recurring-revenue" element={<TwelveCsFlow />} />
        <Route path="/12cs-recurring-revenue/classic" element={<Navigate to="/12cs-recurring-revenue" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/constraint-roadmap" element={<ConstraintRoadmap />} />
        <Route path="/roadmap-session" element={<RoadmapSession />} />
        <Route path="/book-intensive" element={<BookIntensive />} />
        <Route path="/partner-qualify" element={<PartnerQualify />} />
        <Route path="/free-session" element={<FreeWorkingSession />} />
        <Route path="/unsubscribe" element={<Unsubscribe />} />
        <Route path="/engage-giveaway-2026" element={<Navigate to="/valuation-estimate" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/acq-vantage-bonus" element={<Navigate to="/valuation-estimate" replace />} />  {/* retired 27 Nov 2026 */}
        <Route path="/valuation-estimate" element={<ValuationEstimate />} />
        {/* Workshop pre-work: the same questionnaire; the Snapshot is built for the workshop, no call to book. */}
        <Route path="/workshop-rh/snapshot" element={<ValuationEstimate door="workshop" />} />
        {/* Workshop pre-work: the same scorecard, ending on a workshop page with no sales tags. */}
        <Route path="/workshop-rh/scorecard" element={<ReinvestHarvestFlow door="workshop" />} />
        <Route path="/workshop-rh/scorecard/next" element={<WorkshopScorecardNextRoute />} />
        <Route path="/cohort" element={<Cohort />} />
        <Route path="/disclosures" element={<Disclosures />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        {/* Event check-in (QR code at the door, or the front-desk tablet) - unlinked and noindex. */}
        <Route path="/check-in" element={<CheckIn />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
