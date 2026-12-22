import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Database,
  DollarSign,
  Layers,
  Menu,
  Shield,
  Sliders,
  Truck,
  Workflow,
  Wrench,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VantageWordmark } from '../../components/brand/VantageEmblem';
import { Modal } from '../../components/ui/Modal';
import { FieldWrapper, PrimaryButton, TextAreaInput, TextInput } from '../../components/ui/FormFields';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { MONTHLY_TREND_SERIES } from '../../data/seedData';
import { useVantage } from '../../store/VantageContext';
import { DemoRole } from '../../types';

const FLEET_DIST_DATA = [
  { name: 'Powertrain', cost: 6420, fill: '#3E515B' },
  { name: 'Brakes', cost: 4890, fill: '#667F8A' },
  { name: 'Drivetrain', cost: 5210, fill: '#B77D69' },
  { name: 'Tires', cost: 3480, fill: '#929995' },
  { name: 'Reefer', cost: 2640, fill: '#D9CBB8' },
];

const COMP_SHOWCASE_ITEMS = [
  {
    key: 'employees',
    label: 'Employee records',
    metric: '18 Active & Tracked Staff',
    summary: 'Centralized employee profiles linking department, assigned corridor, employment status, and compensation classification.',
    rows: [
      { col1: 'Daniel Kowalski', col2: 'Long-Haul Freight', col3: 'Distance-Based', col4: '$5,890' },
      { col1: 'Elena Rostova', col2: 'Regional Transport', col3: 'Hybrid', col4: '$5,240' },
      { col1: 'Priya Subramanian', col2: 'Port & Drayage', col3: 'Per-Trip', col4: '$5,180' },
    ],
    route: '/app/compensation/employees',
  },
  {
    key: 'routes',
    label: 'Routes and trips',
    metric: '7 Corridors · 36 Logged Trips',
    summary: 'Operational corridor catalog and manually recorded trip logs directly feeding variable compensation inputs.',
    rows: [
      { col1: 'Northern Freight Corridor', col2: 'Chicago → Minneapolis', col3: '658 km', col4: 'Active' },
      { col1: 'Great Lakes Express Loop', col2: 'Detroit → Cleveland', col3: '274 km', col4: 'Active' },
      { col1: 'Atlantic Port Drayage', col2: 'Newark → Allentown', col3: '148 km', col4: 'Active' },
    ],
    route: '/app/compensation/routes',
  },
  {
    key: 'rules',
    label: 'Compensation rules',
    metric: '5 Configurable Rule Models',
    summary: 'Conditional rule builder supporting Fixed Monthly, Distance-Based, Per-Trip, Hybrid, and Operational Allowance formulas with live preview.',
    rows: [
      { col1: 'Interstate Distance-Based', col2: '$3,400 + $0.82/km', col3: '+$420 Allow.', col4: 'Active' },
      { col1: 'Regional Per-Trip Schedule', col2: '$2,850 + $145/trip', col3: '+$260 Allow.', col4: 'Active' },
      { col1: 'Hybrid Cold-Chain Plan', col2: '$3,150 + $0.55/km + $75/trip', col3: '+$380 Allow.', col4: 'Active' },
    ],
    route: '/app/compensation/rules',
  },
  {
    key: 'batches',
    label: 'Calculation batches',
    metric: '7-Step Interactive Engine',
    summary: 'Guided batch execution that selects employees, applies rules, flags threshold exceptions, and computes gross breakdowns.',
    rows: [
      { col1: 'BATCH-2026-12B', col2: '4 Employees', col3: '$20,599.42', col4: 'Pending Review' },
      { col1: 'BATCH-2026-12A', col2: '3 Employees', col3: '$14,310.00', col4: 'Draft' },
      { col1: 'BATCH-2026-11C', col2: '5 Employees', col3: '$26,420.00', col4: 'Approved' },
    ],
    route: '/app/compensation/calculate',
  },
  {
    key: 'approvals',
    label: 'Reviews and approvals',
    metric: 'Governed Multi-Stage Sign-Off',
    summary: 'Structured review queue separating Draft, Pending Review, Approved, and Returned batches with threaded audit comments.',
    rows: [
      { col1: 'Submit for Review', col2: 'Compensation Manager', col3: 'Audit Logged', col4: 'Verified' },
      { col1: 'Approve Settlement', col2: 'Administrator', col3: 'Confirmation Gate', col4: 'Verified' },
      { col1: 'Return with Notes', col2: 'Exception Resolution', col3: 'Full History', col4: 'Verified' },
    ],
    route: '/app/compensation/approvals',
  },
  {
    key: 'reporting',
    label: 'Reporting',
    metric: '6 Analytical Views + CSV Export',
    summary: 'Monthly totals, route-linked payouts, rule distributions, historical comparisons, and exception reports exportable to CSV.',
    rows: [
      { col1: 'Monthly Settlement Trend', col2: 'Jul – Dec 2026', col3: '+17.5% Vol', col4: 'CSV Ready' },
      { col1: 'Rule Distribution Audit', col2: '5 Active Models', col3: '100% Mapped', col4: 'CSV Ready' },
      { col1: 'Exception Variance Log', col2: '3 Flagged Lines', col3: 'Tracked', col4: 'CSV Ready' },
    ],
    route: '/app/compensation/reports',
  },
];

const FLEET_SHOWCASE_ITEMS = [
  {
    key: 'vehicles',
    label: 'Vehicle records',
    metric: '16 Commercial Fleet Assets',
    summary: 'Full asset profiles spanning heavy tractors, refrigerated carriers, box trucks, and electric delivery vans.',
    rows: [
      { col1: 'VTG-4401-IL', col2: 'Volvo FH16 540 Tractor', col3: '142,860 km', col4: 'Operational' },
      { col1: 'VTG-4404-IN', col2: 'Isuzu FTR Box 26ft', col3: '94,320 km', col4: 'Under Repair' },
      { col1: 'VTG-4409-IL', col2: 'Mercedes eSprinter Van', col3: '28,410 km', col4: 'Operational' },
    ],
    route: '/app/fleet/vehicles',
  },
  {
    key: 'inspections',
    label: 'Inspections',
    metric: '16 Structured Inspections',
    summary: 'Interactive multi-point Exterior, Mechanical, Safety, and Tire checklists with photo attachment preview and automatic outcome scoring.',
    rows: [
      { col1: 'INS-909 · VEH-209', col2: 'Pre-Operation', col3: '14/14 Pass', col4: 'Passed' },
      { col1: 'INS-903 · VEH-202', col2: 'Scheduled', col3: '1 Attention', col4: 'Attention Required' },
      { col1: 'INS-902 · VEH-204', col2: 'Safety Audit', col3: 'Brake Defect', col4: 'Failed' },
    ],
    route: '/app/fleet/inspections',
  },
  {
    key: 'preventive',
    label: 'Preventive maintenance',
    metric: '12 Time & Mileage Schedules',
    summary: 'Proactive list and calendar scheduling for mileage-based and time-based intervals before breakdowns occur.',
    rows: [
      { col1: 'PM-302 · VEH-202', col2: '187,500 km Major Service', col3: 'Dec 28, 2026', col4: 'Due Soon' },
      { col1: 'PM-305 · VEH-210', col2: '270,000 km Drivetrain', col3: 'Dec 18, 2026', col4: 'Overdue' },
      { col1: 'PM-308 · VEH-206', col2: 'Reefer 2,500-Hr Service', col3: 'Jan 18, 2027', col4: 'Scheduled' },
    ],
    route: '/app/fleet/preventive',
  },
  {
    key: 'corrective',
    label: 'Corrective maintenance',
    metric: '14 Tracked Work Orders',
    summary: 'Full lifecycle work order control from Reported through Diagnosed, Awaiting Parts, In Progress, Completed, and Closed.',
    rows: [
      { col1: 'WO-701 · VEH-204', col2: 'Rear air brake chamber', col3: '$1,680 est.', col4: 'In Progress' },
      { col1: 'WO-702 · VEH-210', col2: 'Clutch actuator assembly', col3: '$3,250 est.', col4: 'Awaiting Parts' },
      { col1: 'WO-706 · VEH-206', col2: 'Defrost sensor calibration', col3: '$585 actual', col4: 'Completed' },
    ],
    route: '/app/fleet/work-orders',
  },
  {
    key: 'tires',
    label: 'Tires',
    metric: '22 Serialized Tire Assets',
    summary: 'Inventory-to-axle assignment tracking tread depth, mileage accumulation, condition grades, and full lifecycle timelines.',
    rows: [
      { col1: 'TIR-501 · Michelin X Line', col2: 'VEH-201 · Steer Left', col3: '11.4 mm', col4: 'Good' },
      { col1: 'TIR-509 · Goodyear RSA', col2: 'VEH-204 · Rear R Outer', col3: '4.2 mm', col4: 'Replace Soon' },
      { col1: 'TIR-517 · Michelin X Line', col2: 'Chicago Central Depot', col3: '15.5 mm', col4: 'In Stock' },
    ],
    route: '/app/fleet/tires',
  },
  {
    key: 'suppliers',
    label: 'Workshops and suppliers',
    metric: '7 Partner Workshops',
    summary: 'Shared vendor directory connecting workshops, OEM parts distributors, and service specialists directly to work orders.',
    rows: [
      { col1: 'Northstar Heavy Truck Center', col2: 'Heavy Workshop', col3: 'Chicago, IL', col4: 'Active' },
      { col1: 'Great Lakes Commercial Tire', col2: 'Tire & Alignment', col3: 'Dearborn, MI', col4: 'Active' },
      { col1: 'ThermoGuard Reefer Works', col2: 'Refrigeration', col3: 'Kansas City, MO', col4: 'Active' },
    ],
    route: '/app/fleet/suppliers',
  },
  {
    key: 'costs',
    label: 'Maintenance costs',
    metric: 'Preventive vs. Corrective Visibility',
    summary: 'Per-vehicle maintenance expenditure, parts vs. labor breakdown, and rolling monthly spend tracking.',
    rows: [
      { col1: 'Preventive Maintenance Spend', col2: '6-Month Window', col3: '$50,400', col4: '53% Share' },
      { col1: 'Corrective Repair Spend', col2: '6-Month Window', col3: '$44,540', col4: '47% Share' },
      { col1: 'Average Cost / Active Unit', col2: 'December 2026', col3: '$1,196', col4: 'Tracked' },
    ],
    route: '/app/fleet/costs',
  },
  {
    key: 'usage',
    label: 'Usage history',
    metric: 'Verified Odometer Utilization',
    summary: 'Structured start-to-end mileage logs categorized by route, port transfer, urban delivery, and depot shuttle.',
    rows: [
      { col1: 'VEH-201 · Daniel Kowalski', col2: 'Commercial Route', col3: '658 km', col4: 'Dec 18' },
      { col1: 'VEH-206 · Hannah Lindqvist', col2: 'Commercial Route', col3: '402 km', col4: 'Dec 16' },
      { col1: 'VEH-209 · Amina Diallo', col2: 'Urban Delivery', col3: '92 km', col4: 'Dec 19' },
    ],
    route: '/app/fleet/costs',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { switchRole, pushToast } = useVantage();

  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeCompTab, setActiveCompTab] = useState(COMP_SHOWCASE_ITEMS[0].key);
  const [activeFleetTab, setActiveFleetTab] = useState(FLEET_SHOWCASE_ITEMS[0].key);

  // Interactive modals (Sign in role selector, Demo contact form, Privacy/Terms)
  const [signInOpen, setSignInOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    organization: '',
    message: '',
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const chartsRef = useRef<HTMLDivElement>(null);
  const chartsInView = useInView(chartsRef, { once: true, amount: 0.25 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    // Restrained parallax: max ±7px
    setParallax({ x: nx * 14, y: ny * 10 });
  };

  const enterPlatformAs = (role: DemoRole, destination = '/app/overview') => {
    switchRole(role);
    setSignInOpen(false);
    navigate(destination);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim()) return;
    setContactSubmitted(true);
    pushToast({
      type: 'success',
      title: 'Demo inquiry recorded',
      description: 'This is a frontend prototype confirmation — no external data was transmitted.',
    });
  };

  const activeCompItem =
    COMP_SHOWCASE_ITEMS.find((i) => i.key === activeCompTab) || COMP_SHOWCASE_ITEMS[0];
  const activeFleetItem =
    FLEET_SHOWCASE_ITEMS.find((i) => i.key === activeFleetTab) || FLEET_SHOWCASE_ITEMS[0];

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#29343A]">
      {/* 5.1 NAVIGATION */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#E4E2DC] bg-[#FCFBF8]/94 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-[1360px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <a href="#top" className="focus:outline-none">
              <VantageWordmark
                variant={scrolled ? 'dark' : 'light'}
                subtitle="Enterprise Platform"
              />
            </a>
          </div>

          {/* Center links */}
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {[
              { label: 'Platform', id: 'platform' },
              { label: 'Compensation', id: 'compensation-showcase' },
              { label: 'Fleet Management', id: 'fleet-showcase' },
              { label: 'Capabilities', id: 'capabilities' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`text-[13px] font-medium transition-colors ${
                  scrolled
                    ? 'text-[#3E515B] hover:text-[#29343A]'
                    : 'text-[#FCFBF8]/85 hover:text-[#FCFBF8]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={() => setSignInOpen(true)}
              className={`rounded-md px-3.5 py-2 text-[13px] font-medium transition-colors ${
                scrolled
                  ? 'text-[#3E515B] hover:bg-[#E7ECEB]/70'
                  : 'text-[#FCFBF8]/90 hover:bg-[#FCFBF8]/10'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => navigate('/app/overview')}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-[13px] font-semibold transition-all ${
                scrolled
                  ? 'bg-[#3E515B] text-[#FCFBF8] hover:bg-[#29343A]'
                  : 'bg-[#FCFBF8] text-[#29343A] hover:bg-[#F5F3EE]'
              }`}
            >
              Explore Platform
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((o) => !o)}
            className={`rounded-md p-2 md:hidden ${
              scrolled ? 'text-[#29343A]' : 'text-[#FCFBF8]'
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-b border-[#E4E2DC] bg-[#FCFBF8] md:hidden"
            >
              <div className="space-y-1 px-5 py-4">
                {[
                  { label: 'Platform', id: 'platform' },
                  { label: 'Compensation', id: 'compensation-showcase' },
                  { label: 'Fleet Management', id: 'fleet-showcase' },
                  { label: 'Capabilities', id: 'capabilities' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="block w-full rounded-md px-3 py-2.5 text-left text-[14px] font-medium text-[#29343A] hover:bg-[#E7ECEB]/60"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="flex flex-col gap-2 pt-3 border-t border-[#E4E2DC]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      setSignInOpen(true);
                    }}
                    className="w-full rounded-md border border-[#E4E2DC] py-2.5 text-[13px] font-medium text-[#3E515B]"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/app/overview')}
                    className="w-full rounded-md bg-[#3E515B] py-2.5 text-[13px] font-semibold text-[#FCFBF8]"
                  >
                    Explore Platform
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 5.2 CINEMATIC HERO WITH LOCAL MP4 VIDEO */}
      <section
        id="top"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#222C31] pt-24 pb-16"
      >
        {/* Background Video + Graceful Fallback */}
        <div className="absolute inset-0">
          {!videoFailed ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              poster="/images/hero-poster.jpg"
              onError={() => setVideoFailed(true)}
              className="h-full w-full object-cover object-center scale-[1.02]"
            >
              <source src="/media/vantage-hero.mp4" type="video/mp4" />
            </video>
          ) : (
            <img
              src="/images/hero-poster.jpg"
              alt="Modern logistics port and commercial transport operations"
              className="h-full w-full object-cover object-center"
            />
          )}
          {/* Restrained neutral charcoal-slate editorial scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#1D262B]/90 via-[#222E34]/78 to-[#222E34]/62" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D262B]/85 via-transparent to-[#1D262B]/40" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
          {/* Left-Aligned Editorial Content */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 xl:col-span-6"
          >
            <div className="inline-flex items-center gap-2.5 border-l-2 border-[#B77D69] pl-3">
              <span className="font-ui text-[11px] font-semibold tracking-[0.2em] text-[#D9CBB8]">
                ONE PLATFORM. TWO CONNECTED OPERATIONS.
              </span>
            </div>

            <h1 className="font-editorial mt-6 text-[48px] leading-[1.04] font-normal text-[#FCFBF8] sm:text-[62px] lg:text-[68px]">
              Clarity across every
              <br />
              <span className="italic text-[#E9DFD2]">moving part.</span>
            </h1>

            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-[#E7ECEB]/88 sm:text-[17px]">
              Bring employee compensation and fleet maintenance together through one connected enterprise management environment.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/app/overview')}
                className="inline-flex items-center gap-2.5 rounded-md bg-[#FCFBF8] px-6 py-3.5 text-[14px] font-semibold text-[#29343A] transition-all hover:bg-[#F5F3EE] active:translate-y-[0.5px]"
              >
                Explore the Platform
                <ArrowRight className="h-4 w-4 text-[#B77D69]" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('platform')}
                className="inline-flex items-center gap-2 rounded-md border border-[#FCFBF8]/30 bg-[#FCFBF8]/8 px-6 py-3.5 text-[14px] font-medium text-[#FCFBF8] transition-colors hover:bg-[#FCFBF8]/14"
              >
                Discover the Modules
              </button>
            </div>
          </motion.div>

          {/* Right Side: Restrained 3D Floating Product Interface Preview */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 xl:col-span-6"
            style={{ perspective: '1200px' }}
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                transform: `rotateY(${-4 + parallax.x * 0.28}deg) rotateX(${2 - parallax.y * 0.25}deg) translate3d(${parallax.x * 0.4}px, ${parallax.y * 0.4}px, 0)`,
                transition: 'transform 160ms ease-out',
              }}
              className="relative mx-auto max-w-[580px] rounded-lg border border-[#E4E2DC]/25 bg-[#FCFBF8] p-5 text-[#29343A] shadow-[0_32px_70px_rgba(12,18,22,0.45)]"
            >
              {/* Mock App Top Bar */}
              <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#3E515B]" />
                  <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3E515B]">
                    VANTAGE Workspace · Live Operational Snapshot
                  </span>
                </div>
                <span className="rounded bg-[#E7ECEB] px-2 py-0.5 font-ui text-[10px] font-semibold text-[#3E515B]">
                  Q4 Cycle
                </span>
              </div>

              {/* Dual Operational Metrics */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-ui text-[11px] font-medium text-[#667F8A]">
                      Compensation Overview
                    </span>
                    <DollarSign className="h-3.5 w-3.5 text-[#667F8A]" />
                  </div>
                  <p className="mt-2 text-[24px] font-semibold tracking-tight text-[#29343A] tabular-nums">
                    $92,150
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-[#667F8A]">18 tracked staff</span>
                    <span className="font-medium text-[#B77D69]">1 batch in review</span>
                  </div>
                </div>

                <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-ui text-[11px] font-medium text-[#667F8A]">
                      Fleet Availability
                    </span>
                    <Truck className="h-3.5 w-3.5 text-[#667F8A]" />
                  </div>
                  <p className="mt-2 text-[24px] font-semibold tracking-tight text-[#29343A] tabular-nums">
                    87.5%
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E4E2DC]">
                      <span className="block h-full w-[87.5%] bg-[#3E515B]" />
                    </span>
                    <span className="text-[11px] text-[#667F8A] tabular-nums">14/16 units</span>
                  </div>
                </div>
              </div>

              {/* Maintenance Status Strip */}
              <div className="mt-3.5 rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-[#667F8A]">
                    Active Maintenance &amp; Approvals
                  </span>
                  <span className="text-[11px] text-[#929995]">Synced across modules</span>
                </div>
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center justify-between rounded bg-[#F5F3EE]/60 px-2.5 py-2 text-[12px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Wrench className="h-3.5 w-3.5 shrink-0 text-[#B77D69]" />
                      <span className="truncate font-medium text-[#29343A]">
                        WO-701 · Rear air brake chamber (VEH-204)
                      </span>
                    </div>
                    <StatusBadge status="In Progress" />
                  </div>
                  <div className="flex items-center justify-between rounded bg-[#F5F3EE]/60 px-2.5 py-2 text-[12px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Calculator className="h-3.5 w-3.5 shrink-0 text-[#667F8A]" />
                      <span className="truncate font-medium text-[#29343A]">
                        BATCH-2026-12B · Mid-Cycle Linehaul Run
                      </span>
                    </div>
                    <StatusBadge status="Pending Review" />
                  </div>
                </div>
              </div>

              {/* Small Activity Indicator */}
              <div className="mt-3.5 flex items-center justify-between border-t border-[#E4E2DC] pt-3 text-[11px] text-[#667F8A]">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#4D7872]" />
                  <span>Latest: INS-909 pre-operation clearance recorded on VEH-209</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/app/overview')}
                  className="font-semibold text-[#3E515B] hover:text-[#B77D69]"
                >
                  Open →
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Operational Indicator */}
        <div className="absolute inset-x-0 bottom-0 z-10 border-t border-[#FCFBF8]/12 bg-[#1D262B]/55 backdrop-blur-xs">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
            <p className="font-ui text-[11px] font-medium tracking-[0.2em] text-[#D9CBB8]">
              WORKFORCE OPERATIONS <span className="mx-2 text-[#FCFBF8]/30">/</span> FLEET OPERATIONS{' '}
              <span className="mx-2 text-[#FCFBF8]/30">/</span> SHARED INTELLIGENCE
            </p>
            <span className="font-ui text-[11px] text-[#E7ECEB]/65">
              Interactive Enterprise Prototype
            </span>
          </div>
        </div>
      </section>

      {/* 5.3 PLATFORM INTRODUCTION — EDITORIAL SPLIT LAYOUT */}
      <section id="platform" className="border-b border-[#E4E2DC] bg-[#F5F3EE] py-20 sm:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B77D69]">
                Unified Architecture
              </span>
              <h2 className="font-editorial mt-3 text-[40px] leading-[1.08] text-[#29343A] sm:text-[52px]">
                Two critical operations.
                <br />
                One connected foundation.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-relaxed text-[#667F8A]">
                Workforce compensation and fleet maintenance rely on the same departments, routes, vehicles, suppliers, and governance controls. VANTAGE gives each team its own purpose-built operational workspace while sharing core catalogs, audit trails, and executive reporting underneath.
              </p>
            </div>
          </div>

          {/* Two Large Visual Feature Panels */}
          <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-2">
            {/* Panel 1: Employee Compensation */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="group flex flex-col justify-between overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-7 transition-colors hover:border-[#667F8A]/60 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[#667F8A]">
                    01 · Employee Compensation
                  </span>
                  <Calculator className="h-4 w-4 text-[#B77D69]" />
                </div>

                {/* Product Screenshot-Style Interface */}
                <div className="mt-5 rounded-md border border-[#E4E2DC] bg-[#F5F3EE] p-4">
                  <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-2.5 text-[11px]">
                    <span className="font-semibold text-[#29343A]">
                      Calculation Preview · Interstate Distance Rule
                    </span>
                    <StatusBadge status="Active" />
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-left">
                    <div className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-[#929995]">Base</p>
                      <p className="mt-0.5 text-[15px] font-semibold text-[#29343A] tabular-nums">$3,400</p>
                    </div>
                    <div className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-[#929995]">2,639 km × $0.82</p>
                      <p className="mt-0.5 text-[15px] font-semibold text-[#667F8A] tabular-nums">$2,000</p>
                    </div>
                    <div className="rounded border border-[#E4E2DC] bg-[#3E515B] p-2.5 text-[#FCFBF8]">
                      <p className="text-[10px] uppercase tracking-wider text-[#D9CBB8]">Gross</p>
                      <p className="mt-0.5 text-[15px] font-semibold tabular-nums">$5,820</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#667F8A]">
                    <span>Batch BATCH-2026-12B · 4 operators</span>
                    <span className="font-medium text-[#B77D69]">1 threshold review</span>
                  </div>
                </div>

                <p className="mt-6 text-[14px] leading-relaxed text-[#667F8A]">
                  Model fixed, distance-based, per-trip, and hybrid compensation structures tied directly to verified corridor routes and multi-stage batch approvals.
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[#E4E2DC] pt-5 text-[13px] text-[#29343A]">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#667F8A]" />
                    Conditional rule engine with real-time formula preview
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#667F8A]" />
                    Seven-step calculation wizard with automatic exception detection
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#667F8A]" />
                    Role-governed review, approval, and revision workflows
                  </li>
                </ul>
              </div>

              <div className="mt-7 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/app/compensation')}
                  className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#3E515B] transition-colors group-hover:text-[#B77D69]"
                >
                  Explore Employee Compensation
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>

            {/* Panel 2: Fleet Maintenance */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="group flex flex-col justify-between overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-7 transition-colors hover:border-[#667F8A]/60 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[#667F8A]">
                    02 · Fleet Maintenance
                  </span>
                  <Wrench className="h-4 w-4 text-[#B77D69]" />
                </div>

                {/* Product Screenshot-Style Interface */}
                <div className="mt-5 rounded-md border border-[#E4E2DC] bg-[#F5F3EE] p-4">
                  <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-2.5 text-[11px]">
                    <span className="font-semibold text-[#29343A]">
                      Safety Inspection &amp; Work Order Queue
                    </span>
                    <StatusBadge status="Under Repair" />
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between rounded border border-[#E4E2DC] bg-[#FCFBF8] px-3 py-2 text-[12px]">
                      <span className="font-medium text-[#29343A]">
                        VEH-204 · Isuzu FTR Box 26ft
                      </span>
                      <span className="font-ui text-[11px] text-[#B77D69]">WO-701 · Brakes</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="rounded bg-[#E7ECEB] py-1.5 font-medium text-[#2D4745]">
                        12 Pass
                      </div>
                      <div className="rounded bg-[#F3ECE2] py-1.5 font-medium text-[#7D5E36]">
                        1 Attention
                      </div>
                      <div className="rounded bg-[#F5E6E4] py-1.5 font-medium text-[#8F3E36]">
                        1 Failed
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#667F8A]">
                    <span>Workshop: Precision Diesel &amp; Telemetry</span>
                    <span className="tabular-nums font-medium text-[#29343A]">Est. $1,680</span>
                  </div>
                </div>

                <p className="mt-6 text-[14px] leading-relaxed text-[#667F8A]">
                  Control vehicle readiness from pre-operation inspections through preventive scheduling, corrective work orders, tire lifecycles, and supplier spend.
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[#E4E2DC] pt-5 text-[13px] text-[#29343A]">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#667F8A]" />
                    Interactive 14-point inspection checklists with defect flagging
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#667F8A]" />
                    End-to-end corrective work orders, parts tracking, and timelines
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#667F8A]" />
                    Serialized tire lifecycle history and cost-per-vehicle analytics
                  </li>
                </ul>
              </div>

              <div className="mt-7 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/app/fleet')}
                  className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#3E515B] transition-colors group-hover:text-[#B77D69]"
                >
                  Explore Fleet Management
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5.4 SHARED PLATFORM CAPABILITIES */}
      <section id="capabilities" className="border-b border-[#E4E2DC] bg-[#FCFBF8] py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B77D69]">
                Shared Core Platform
              </span>
              <h2 className="font-editorial mt-3 text-[36px] leading-[1.1] text-[#29343A] sm:text-[44px]">
                Built once. Shared across every operational module.
              </h2>
              <p className="mt-4 text-[14px] leading-relaxed text-[#667F8A]">
                Instead of maintaining fragmented spreadsheets and disconnected point tools, VANTAGE unifies master catalogs, reporting pipelines, global search, and role governance in a single application layer.
              </p>

              {/* Visual representation of connected platform components */}
              <div className="mt-8 rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] p-5 bg-arch-dots">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-3.5">
                    <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                      Application A
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-[#29343A]">
                      Employee Compensation
                    </p>
                    <p className="mt-1 text-[11px] text-[#929995]">
                      Rules · Trips · Batches · Approvals
                    </p>
                  </div>
                  <div className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-3.5">
                    <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                      Application B
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-[#29343A]">
                      Fleet Maintenance
                    </p>
                    <p className="mt-1 text-[11px] text-[#929995]">
                      Assets · Inspections · Work Orders · Tires
                    </p>
                  </div>
                </div>
                <div className="my-2.5 flex justify-around">
                  <span className="h-5 w-px bg-[#B77D69]" />
                  <span className="h-5 w-px bg-[#B77D69]" />
                </div>
                <div className="rounded-md bg-[#3E515B] p-4 text-[#FCFBF8]">
                  <div className="flex items-center justify-between">
                    <span className="font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9CBB8]">
                      VANTAGE Shared Services Layer
                    </span>
                    <Layers className="h-3.5 w-3.5 text-[#D9CBB8]" />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                    {['Master Catalogs', 'Global Search', 'Unified Reporting', 'Activity Audit', 'Role Controls'].map(
                      (tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#FCFBF8]/15 bg-[#FCFBF8]/8 px-2 py-0.5 text-[#E7ECEB]"
                        >
                          {tag}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: Database,
                  title: 'Shared catalogs',
                  desc: 'Departments, categories, workshops, suppliers, and operational statuses managed centrally and reflected instantaneously across every form.',
                },
                {
                  icon: Layers,
                  title: 'Reusable services',
                  desc: 'Common search, CSV export, notification streams, and audit timelines operate identically across workforce and fleet workflows.',
                },
                {
                  icon: BarChart3,
                  title: 'Centralized reporting',
                  desc: 'Cross-module cost visibility bringing compensation disbursements and fleet maintenance expenditure into one executive ledger.',
                },
                {
                  icon: Workflow,
                  title: 'Configurable workflows',
                  desc: 'Adaptable compensation formulas, approval sign-offs, inspection checklists, and work order lifecycles without code rewrites.',
                },
                {
                  icon: Sliders,
                  title: 'Consistent data structures',
                  desc: 'Drivers, corridors, vehicles, and workshops share clean relational identifiers so every activity traces back to its source.',
                },
                {
                  icon: Shield,
                  title: 'Role-based access',
                  desc: 'Dedicated operational views for Administrators, Compensation Managers, and Fleet Managers with instant role switching in demo mode.',
                },
              ].map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="flex flex-col justify-between rounded-lg border border-[#E4E2DC] bg-[#F5F3EE]/55 p-6 transition-colors hover:border-[#667F8A]/50 hover:bg-[#FCFBF8]"
                  >
                    <div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E4E2DC] bg-[#FCFBF8] text-[#3E515B]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="mt-4 text-[16px] font-semibold text-[#29343A]">
                        {cap.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#667F8A]">
                        {cap.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5.5 OPERATIONAL INTELLIGENCE SECTION */}
      <section ref={chartsRef} className="border-b border-[#E4E2DC] bg-[#F5F3EE] py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B77D69]">
                Operational Intelligence
              </span>
              <h2 className="font-editorial mt-2 text-[36px] leading-[1.1] text-[#29343A] sm:text-[44px]">
                Real-time visibility into cost, activity, and readiness.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/reports')}
              className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#3E515B] hover:text-[#B77D69]"
            >
              Open Unified Reporting Center
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Compensation Processing Trend */}
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#29343A]">
                    Compensation Processing &amp; Fleet Spend
                  </h3>
                  <p className="text-[12px] text-[#667F8A]">
                    Six-month operational cost progression (Jul – Dec 2026)
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-ui text-[#667F8A]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#3E515B]" />
                    Compensation
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#B77D69]" />
                    Fleet Maintenance
                  </span>
                </div>
              </div>
              <div className="mt-6 h-[260px] w-full">
                {chartsInView && (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={MONTHLY_TREND_SERIES} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="landComp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#667F8A" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#667F8A" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" vertical={false} />
                      <XAxis dataKey="month" stroke="#929995" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis
                        stroke="#929995"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FCFBF8',
                          borderColor: '#E4E2DC',
                          borderRadius: '6px',
                          fontSize: '12px',
                        }}
                        formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                      />
                      <Area
                        type="monotone"
                        dataKey="compensation"
                        name="Compensation"
                        stroke="#3E515B"
                        strokeWidth={2}
                        fill="url(#landComp)"
                      />
                      <Area
                        type="monotone"
                        dataKey="fleetTotal"
                        name="Fleet Maintenance"
                        stroke="#B77D69"
                        strokeWidth={2}
                        fill="transparent"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Fleet Maintenance Distribution */}
            <div className="flex flex-col justify-between rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-5">
              <div>
                <h3 className="text-[15px] font-semibold text-[#29343A]">
                  Fleet Maintenance Distribution
                </h3>
                <p className="text-[12px] text-[#667F8A]">
                  Expenditure across primary mechanical categories
                </p>
              </div>
              <div className="mt-5 h-[200px] w-full">
                {chartsInView && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={FLEET_DIST_DATA} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" vertical={false} />
                      <XAxis dataKey="name" stroke="#929995" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis
                        stroke="#929995"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `$${v / 1000}k`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FCFBF8',
                          borderColor: '#E4E2DC',
                          borderRadius: '6px',
                          fontSize: '12px',
                        }}
                        formatter={(value: number) => [`$${value.toLocaleString()}`, 'Spend']}
                      />
                      <Bar dataKey="cost" radius={[3, 3, 0, 0]} barSize={28}>
                        {FLEET_DIST_DATA.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#E4E2DC] pt-4">
                <div>
                  <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Cost Ratio</p>
                  <p className="mt-0.5 text-[16px] font-semibold text-[#29343A] tabular-nums">53 / 47</p>
                  <p className="text-[10px] text-[#667F8A]">Prev. vs Corr.</p>
                </div>
                <div>
                  <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Inspections</p>
                  <p className="mt-0.5 text-[16px] font-semibold text-[#29343A] tabular-nums">16</p>
                  <p className="text-[10px] text-[#667F8A]">81% pass rate</p>
                </div>
                <div>
                  <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Batches</p>
                  <p className="mt-0.5 text-[16px] font-semibold text-[#29343A] tabular-nums">8</p>
                  <p className="text-[10px] text-[#667F8A]">Full audit log</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5.6 PRODUCT EXPLORATION SECTION */}
      <section className="bg-[#FCFBF8] py-20 sm:py-28">
        <div className="mx-auto max-w-[1360px] space-y-20 px-5 sm:px-8">
          {/* Showcase 1: Compensation */}
          <div id="compensation-showcase" className="scroll-mt-24">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B77D69]">
                  Module Showcase 01
                </span>
                <h2 className="font-editorial mt-2 text-[38px] leading-[1.08] text-[#29343A]">
                  Employee Compensation
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#667F8A]">
                  Inspect how employee directories, corridor routes, rule formulas, calculation batches, and executive approvals work together seamlessly.
                </p>

                <div className="mt-6 space-y-1">
                  {COMP_SHOWCASE_ITEMS.map((item) => {
                    const active = item.key === activeCompTab;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setActiveCompTab(item.key)}
                        className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-[13px] font-medium transition-all ${
                          active
                            ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8]'
                            : 'border-transparent bg-transparent text-[#3E515B] hover:border-[#E4E2DC] hover:bg-[#F5F3EE]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowRight className={`h-3.5 w-3.5 ${active ? 'text-[#D9CBB8]' : 'opacity-40'}`} />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <PrimaryButton onClick={() => navigate('/app/compensation')}>
                    Explore Compensation
                    <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="h-full rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E2DC] pb-4">
                    <div>
                      <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                        {activeCompItem.metric}
                      </p>
                      <h3 className="mt-1 text-[20px] font-semibold text-[#29343A]">
                        {activeCompItem.label}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(activeCompItem.route)}
                      className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-3 py-1.5 text-[12px] font-medium text-[#3E515B] hover:bg-[#E7ECEB]"
                    >
                      Open Live View →
                    </button>
                  </div>

                  <p className="mt-4 text-[14px] leading-relaxed text-[#667F8A]">
                    {activeCompItem.summary}
                  </p>

                  <div className="mt-6 overflow-hidden rounded-md border border-[#E4E2DC] bg-[#FCFBF8]">
                    <div className="divide-y divide-[#E4E2DC]">
                      {activeCompItem.rows.map((r, i) => (
                        <div
                          key={i}
                          className="grid grid-cols-2 gap-3 px-4 py-3.5 text-[13px] sm:grid-cols-4 sm:items-center"
                        >
                          <span className="font-semibold text-[#29343A]">{r.col1}</span>
                          <span className="text-[#667F8A]">{r.col2}</span>
                          <span className="font-ui text-[#3E515B] tabular-nums">{r.col3}</span>
                          <div className="sm:text-right">
                            <StatusBadge status={r.col4} dot={false} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E4E2DC]" />

          {/* Showcase 2: Fleet Management */}
          <div id="fleet-showcase" className="scroll-mt-24">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-8">
                <div className="h-full rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E2DC] pb-4">
                    <div>
                      <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                        {activeFleetItem.metric}
                      </p>
                      <h3 className="mt-1 text-[20px] font-semibold text-[#29343A]">
                        {activeFleetItem.label}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(activeFleetItem.route)}
                      className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-3 py-1.5 text-[12px] font-medium text-[#3E515B] hover:bg-[#E7ECEB]"
                    >
                      Open Live View →
                    </button>
                  </div>

                  <p className="mt-4 text-[14px] leading-relaxed text-[#667F8A]">
                    {activeFleetItem.summary}
                  </p>

                  <div className="mt-6 overflow-hidden rounded-md border border-[#E4E2DC] bg-[#FCFBF8]">
                    <div className="divide-y divide-[#E4E2DC]">
                      {activeFleetItem.rows.map((r, i) => (
                        <div
                          key={i}
                          className="grid grid-cols-2 gap-3 px-4 py-3.5 text-[13px] sm:grid-cols-4 sm:items-center"
                        >
                          <span className="font-semibold text-[#29343A]">{r.col1}</span>
                          <span className="text-[#667F8A]">{r.col2}</span>
                          <span className="font-ui text-[#3E515B] tabular-nums">{r.col3}</span>
                          <div className="sm:text-right">
                            <StatusBadge status={r.col4} dot={false} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-4">
                <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B77D69]">
                  Module Showcase 02
                </span>
                <h2 className="font-editorial mt-2 text-[38px] leading-[1.08] text-[#29343A]">
                  Vehicle Fleet Management
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#667F8A]">
                  From multi-point safety checklists and preventive calendars to corrective work orders, tire lifecycle tracking, and workshop costs.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                  {FLEET_SHOWCASE_ITEMS.map((item) => {
                    const active = item.key === activeFleetTab;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setActiveFleetTab(item.key)}
                        className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2 text-left text-[13px] font-medium transition-all ${
                          active
                            ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8]'
                            : 'border-transparent bg-transparent text-[#3E515B] hover:border-[#E4E2DC] hover:bg-[#F5F3EE]'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <ArrowRight className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#D9CBB8]' : 'opacity-40'}`} />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <PrimaryButton onClick={() => navigate('/app/fleet')}>
                    Explore Fleet Management
                    <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5.7 CLOSING ARCHITECTURAL CTA */}
      <section className="relative overflow-hidden border-t border-[#E4E2DC] bg-[#F5F3EE] bg-arch-grid py-24">
        <div className="mx-auto max-w-[1040px] px-5 text-center sm:px-8">
          <div className="mx-auto mb-5 flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E2DC] bg-[#FCFBF8]">
            <Activity className="h-4 w-4 text-[#B77D69]" />
          </div>
          <h2 className="font-editorial text-[44px] leading-[1.06] text-[#29343A] sm:text-[58px]">
            Bring your operations into focus.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#667F8A]">
            Explore a connected environment built around the operational complexity of workforce compensation and fleet maintenance.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate('/app/overview')}
              className="inline-flex items-center gap-2.5 rounded-md bg-[#3E515B] px-7 py-3.5 text-[14px] font-semibold text-[#FCFBF8] transition-colors hover:bg-[#29343A]"
            >
              Enter VANTAGE
              <ArrowRight className="h-4 w-4 text-[#D9CBB8]" />
            </button>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-6 py-3.5 text-[14px] font-medium text-[#29343A] transition-colors hover:bg-[#E7ECEB]"
            >
              Demo Contact Inquiry
            </button>
          </div>
        </div>
      </section>

      {/* 5.8 DEEP SLATE ARCHITECTURAL FOOTER */}
      <footer className="relative overflow-hidden bg-[#3E515B] text-[#E7ECEB]">
        {/* Subtle architectural line motif */}
        <svg
          className="pointer-events-none absolute right-0 top-0 h-full w-[420px] opacity-[0.07]"
          viewBox="0 0 420 360"
          fill="none"
          aria-hidden="true"
        >
          <path d="M40 0V360M140 0V360M240 0V360M340 0V360" stroke="#FCFBF8" strokeWidth="1" />
          <path d="M0 90H420M0 180H420M0 270H420" stroke="#FCFBF8" strokeWidth="1" />
          <rect x="140" y="90" width="100" height="90" stroke="#D9CBB8" strokeWidth="1.5" />
          <rect x="240" y="180" width="100" height="90" stroke="#B77D69" strokeWidth="1.5" />
        </svg>

        <div className="relative mx-auto max-w-[1360px] px-5 py-16 sm:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <VantageWordmark variant="light" subtitle="Workforce & Fleet Ops" />
              <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#D9CBB8]/80">
                An interactive enterprise platform prototype unifying employee compensation management and commercial fleet maintenance under one shared operational architecture.
              </p>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-md border border-[#FCFBF8]/20 bg-[#FCFBF8]/8 px-3.5 py-2 text-[12px] font-medium text-[#FCFBF8] transition-colors hover:bg-[#FCFBF8]/14"
              >
                Open Demo Contact Form
                <ArrowRight className="h-3.5 w-3.5 text-[#D9CBB8]" />
              </button>
            </div>

            <div className="lg:col-span-2">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9CBB8]">
                Platform
              </p>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#E7ECEB]/80">
                <li>
                  <button type="button" onClick={() => navigate('/app/overview')} className="hover:text-[#FCFBF8]">
                    Executive Overview
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/catalogs')} className="hover:text-[#FCFBF8]">
                    Shared Catalogs
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/reports')} className="hover:text-[#FCFBF8]">
                    Unified Reporting
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/activity')} className="hover:text-[#FCFBF8]">
                    Activity Center
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9CBB8]">
                Compensation
              </p>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#E7ECEB]/80">
                <li>
                  <button type="button" onClick={() => navigate('/app/compensation/employees')} className="hover:text-[#FCFBF8]">
                    Employee Directory
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/compensation/rules')} className="hover:text-[#FCFBF8]">
                    Compensation Rules
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/compensation/calculate')} className="hover:text-[#FCFBF8]">
                    Calculation Engine
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/compensation/approvals')} className="hover:text-[#FCFBF8]">
                    Reviews &amp; Approvals
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9CBB8]">
                Fleet Management
              </p>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#E7ECEB]/80">
                <li>
                  <button type="button" onClick={() => navigate('/app/fleet/vehicles')} className="hover:text-[#FCFBF8]">
                    Vehicle Directory
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/fleet/inspections')} className="hover:text-[#FCFBF8]">
                    Inspections
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/fleet/work-orders')} className="hover:text-[#FCFBF8]">
                    Work Orders
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/app/fleet/tires')} className="hover:text-[#FCFBF8]">
                    Tire Management
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9CBB8]">
                Demo Contact
              </p>
              <ul className="mt-3.5 space-y-2 text-[13px] text-[#E7ECEB]/80">
                <li>Prototype Environment</li>
                <li>demo-ops@vantage-demo.io</li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/app/help')}
                    className="text-[#D9CBB8] underline underline-offset-4 hover:text-[#FCFBF8]"
                  >
                    Guided Demo Journeys
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#FCFBF8]/12 pt-6 text-[12px] text-[#D9CBB8]/70 sm:flex-row">
            <p>© 2026 VANTAGE Prototype — Interactive Enterprise Workforce &amp; Fleet Operations Demo.</p>
            <div className="flex items-center gap-6">
              <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-[#FCFBF8]">
                Privacy
              </button>
              <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-[#FCFBF8]">
                Terms
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Sign In / Choose Demo Role Modal */}
      <Modal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        title="Sign in to VANTAGE Prototype"
        subtitle="Select a demo role to explore tailored navigation and operational controls."
        size="sm"
      >
        <div className="space-y-2.5">
          {(
            [
              {
                role: 'Administrator' as DemoRole,
                desc: 'Full access to Executive Overview, Compensation, Fleet, Shared Catalogs, and Administration.',
                dest: '/app/overview',
              },
              {
                role: 'Compensation Manager' as DemoRole,
                desc: 'Focused workspace for Employee Directory, Rules Engine, Calculation Batches, and Approvals.',
                dest: '/app/compensation',
              },
              {
                role: 'Fleet Manager' as DemoRole,
                desc: 'Operational workspace for Vehicles, Inspections, Preventive Schedules, Work Orders, and Tires.',
                dest: '/app/fleet',
              },
            ]
          ).map((opt) => (
            <button
              key={opt.role}
              type="button"
              onClick={() => enterPlatformAs(opt.role, opt.dest)}
              className="flex w-full items-start justify-between gap-3 rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4 text-left transition-colors hover:border-[#3E515B] hover:bg-[#E7ECEB]/50"
            >
              <div>
                <p className="text-[14px] font-semibold text-[#29343A]">{opt.role}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-[#667F8A]">{opt.desc}</p>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#B77D69]" />
            </button>
          ))}
        </div>
      </Modal>

      {/* Demo Contact Form Modal */}
      <Modal
        open={contactOpen}
        onClose={() => {
          setContactOpen(false);
          setContactSubmitted(false);
        }}
        title="Demo Contact Inquiry"
        subtitle="Frontend prototype form — submissions produce a local confirmation only."
        size="md"
      >
        {contactSubmitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E7ECEB] text-[#4D7872]">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-[17px] font-semibold text-[#29343A]">
              Demo inquiry confirmed
            </h3>
            <p className="mt-2 text-[13px] text-[#667F8A]">
              Thank you, {contactForm.name}. Your frontend demonstration message for{' '}
              <span className="font-medium text-[#29343A]">
                {contactForm.organization || 'your organization'}
              </span>{' '}
              has been acknowledged locally.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <PrimaryButton onClick={() => navigate('/app/overview')}>
                Enter VANTAGE Workspace
              </PrimaryButton>
            </div>
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FieldWrapper label="Full Name" required>
                <TextInput
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Alex Mercer"
                />
              </FieldWrapper>
              <FieldWrapper label="Work Email" required>
                <TextInput
                  required
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="alex@example.com"
                />
              </FieldWrapper>
            </div>
            <FieldWrapper label="Organization">
              <TextInput
                value={contactForm.organization}
                onChange={(e) => setContactForm({ ...contactForm, organization: e.target.value })}
                placeholder="Enterprise Logistics Group"
              />
            </FieldWrapper>
            <FieldWrapper label="Operational Focus">
              <TextAreaInput
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Tell us about your compensation workflows or fleet maintenance requirements..."
              />
            </FieldWrapper>
            <div className="flex justify-end gap-2.5 pt-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                onClick={() => setContactOpen(false)}
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton type="submit">Send Demo Confirmation</PrimaryButton>
            </div>
          </form>
        )}
      </Modal>

      {/* Privacy & Terms Demo Modal */}
      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Prototype Privacy Notice' : 'Prototype Terms of Use'}
        size="md"
        footer={
          <PrimaryButton onClick={() => setLegalModal(null)}>Close</PrimaryButton>
        }
      >
        <div className="space-y-3 text-[13px] leading-relaxed text-[#3E515B]">
          {legalModal === 'privacy' ? (
            <>
              <p>
                VANTAGE is a frontend-only interactive enterprise software prototype. All employee, vehicle, maintenance, and compensation records displayed are fictional demonstration datasets.
              </p>
              <p>
                Changes made during your session are stored exclusively in your browser's localStorage so your edits persist across refreshes. No personal data is transmitted to external servers.
              </p>
            </>
          ) : (
            <>
              <p>
                This application demonstrates unified product design, calculation workflows, and operational data structures for Employee Compensation and Vehicle Fleet Maintenance.
              </p>
              <p>
                All compensation formulas and role switches are demonstration features intended for interactive evaluation rather than production payroll processing or access enforcement.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};
