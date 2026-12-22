import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Bell,
  Calculator,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  Database,
  DollarSign,
  ExternalLink,
  FileBarChart2,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Route,
  Search,
  Settings,
  Shield,
  Sliders,
  Truck,
  Users,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { VantageWordmark } from '../brand/VantageEmblem';
import { DemoRole } from '../../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  roles?: DemoRole[];
}

export const AppShell: React.FC = () => {
  const {
    currentRole,
    currentUser,
    switchRole,
    employees,
    vehicles,
    workOrders,
    suppliers,
    batches,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useVantage();

  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const pendingBatchesCount = batches.filter((b) => b.status === 'Pending Review').length;
  const openWoCount = workOrders.filter(
    (w) => w.status !== 'Completed' && w.status !== 'Closed'
  ).length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const isCompActive = location.pathname.startsWith('/app/compensation');
  const isFleetActive = location.pathname.startsWith('/app/fleet');

  // Close popovers on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K for global search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const workspaceNav: NavItem[] = [
    { label: 'Overview', to: '/app/overview', icon: LayoutDashboard },
    {
      label: 'Employee Compensation',
      to: '/app/compensation',
      icon: DollarSign,
      badge: pendingBatchesCount > 0 ? pendingBatchesCount : undefined,
      roles: ['Administrator', 'Compensation Manager'],
    },
    {
      label: 'Fleet Management',
      to: '/app/fleet',
      icon: Truck,
      badge: openWoCount > 0 ? openWoCount : undefined,
      roles: ['Administrator', 'Fleet Manager'],
    },
  ];

  const compSubNav: NavItem[] = [
    { label: 'Compensation Overview', to: '/app/compensation', icon: LayoutDashboard },
    { label: 'Employee Directory', to: '/app/compensation/employees', icon: Users },
    { label: 'Routes & Trips', to: '/app/compensation/routes', icon: Route },
    { label: 'Compensation Rules', to: '/app/compensation/rules', icon: Sliders },
    { label: 'Calculation Engine', to: '/app/compensation/calculate', icon: Calculator },
    {
      label: 'Reviews & Approvals',
      to: '/app/compensation/approvals',
      icon: FileCheck2,
      badge: pendingBatchesCount > 0 ? pendingBatchesCount : undefined,
    },
    { label: 'Compensation Reports', to: '/app/compensation/reports', icon: FileBarChart2 },
  ];

  const fleetSubNav: NavItem[] = [
    { label: 'Fleet Overview', to: '/app/fleet', icon: LayoutDashboard },
    { label: 'Vehicle Directory', to: '/app/fleet/vehicles', icon: Truck },
    { label: 'Inspections', to: '/app/fleet/inspections', icon: ClipboardCheck },
    { label: 'Preventive Maintenance', to: '/app/fleet/preventive', icon: CalendarClock },
    {
      label: 'Work Orders',
      to: '/app/fleet/work-orders',
      icon: Wrench,
      badge: openWoCount > 0 ? openWoCount : undefined,
    },
    { label: 'Tire Management', to: '/app/fleet/tires', icon: CircleDot },
    { label: 'Workshops & Suppliers', to: '/app/fleet/suppliers', icon: Warehouse },
    { label: 'Costs & Usage History', to: '/app/fleet/costs', icon: BarChart3 },
  ];

  const sharedNav: NavItem[] = [
    { label: 'Reports', to: '/app/reports', icon: BarChart3 },
    {
      label: 'Shared Catalogs',
      to: '/app/catalogs',
      icon: Database,
      roles: ['Administrator', 'Compensation Manager', 'Fleet Manager'],
    },
    { label: 'Activity Center', to: '/app/activity', icon: Activity },
  ];

  const adminNav: NavItem[] = [
    { label: 'Users & Roles', to: '/app/users', icon: Shield, roles: ['Administrator'] },
    { label: 'Settings', to: '/app/settings', icon: Settings },
  ];

  const canSee = (item: NavItem) => !item.roles || item.roles.includes(currentRole);

  // Global search results grouped across both applications
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const empMatches = employees
      .filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.position.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const batchMatches = batches
      .filter(
        (b) =>
          b.id.toLowerCase().includes(q) ||
          b.title.toLowerCase().includes(q) ||
          b.status.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const vehMatches = vehicles
      .filter(
        (v) =>
          v.registrationNumber.toLowerCase().includes(q) ||
          v.id.toLowerCase().includes(q) ||
          `${v.make} ${v.model}`.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const woMatches = workOrders
      .filter(
        (w) =>
          w.id.toLowerCase().includes(q) ||
          w.issueSummary.toLowerCase().includes(q) ||
          w.status.toLowerCase().includes(q) ||
          w.vehicleId.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const supMatches = suppliers
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.serviceCategory.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const reportMatches = [
      { label: 'Unified Operational Report', to: '/app/reports' },
      { label: 'Monthly Compensation Report', to: '/app/compensation/reports' },
      { label: 'Fleet Maintenance Costs & Usage', to: '/app/fleet/costs' },
    ].filter((r) => r.label.toLowerCase().includes(q));

    return {
      employees: empMatches,
      batches: batchMatches,
      vehicles: vehMatches,
      workOrders: woMatches,
      suppliers: supMatches,
      reports: reportMatches,
      total:
        empMatches.length +
        batchMatches.length +
        vehMatches.length +
        woMatches.length +
        supMatches.length +
        reportMatches.length,
    };
  }, [searchQuery, employees, batches, vehicles, workOrders, suppliers]);

  // Breadcrumb generation
  const breadcrumbs = useMemo(() => {
    const parts = location.pathname.replace(/^\/app\/?/, '').split('/').filter(Boolean);
    const labelMap: Record<string, string> = {
      overview: 'Executive Overview',
      compensation: 'Employee Compensation',
      employees: 'Employee Directory',
      routes: 'Routes & Trips',
      rules: 'Compensation Rules',
      calculate: 'Calculation Engine',
      approvals: 'Reviews & Approvals',
      reports: 'Reports',
      fleet: 'Fleet Management',
      vehicles: 'Vehicle Directory',
      inspections: 'Inspections',
      preventive: 'Preventive Maintenance',
      'work-orders': 'Work Orders',
      tires: 'Tire Management',
      suppliers: 'Workshops & Suppliers',
      costs: 'Costs & Usage',
      catalogs: 'Shared Catalogs',
      activity: 'Activity Center',
      users: 'Users & Roles',
      settings: 'Settings',
      help: 'Help & Support',
    };
    const crumbs: { label: string; to: string }[] = [{ label: 'VANTAGE', to: '/app/overview' }];
    let acc = '/app';
    parts.forEach((p) => {
      acc += `/${p}`;
      crumbs.push({ label: labelMap[p] || p.toUpperCase(), to: acc });
    });
    return crumbs;
  }, [location.pathname]);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const renderNavLink = (item: NavItem, endMatch = false) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={endMatch}
        className={({ isActive }) =>
          `group relative flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
            isActive
              ? 'bg-[#FCFBF8]/12 text-[#FCFBF8]'
              : 'text-[#D9CBB8]/80 hover:bg-[#FCFBF8]/7 hover:text-[#FCFBF8]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-[#B77D69]" />
            )}
            <Icon
              className={`h-4 w-4 shrink-0 ${
                isActive ? 'text-[#D9CBB8]' : 'text-[#9EB0B8] group-hover:text-[#FCFBF8]'
              }`}
            />
            {!collapsed && <span className="truncate flex-1">{item.label}</span>}
            {!collapsed && item.badge !== undefined && (
              <span className="rounded bg-[#B77D69] px-1.5 py-0.5 text-[10px] font-semibold text-[#FCFBF8] tabular-nums">
                {item.badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#3E515B] text-[#FCFBF8]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#FCFBF8]/10 px-4">
        <Link to="/app/overview" className="focus:outline-none">
          <VantageWordmark
            variant="light"
            subtitle={collapsed && !isMobile ? undefined : 'Enterprise Ops'}
            compact={collapsed && !isMobile}
          />
        </Link>
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded p-1 text-[#D9CBB8]/70 transition-colors hover:bg-[#FCFBF8]/10 hover:text-[#FCFBF8]"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded p-1 text-[#D9CBB8]/70 hover:bg-[#FCFBF8]/10 hover:text-[#FCFBF8]"
            aria-label="Close navigation drawer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {/* Workspace Switcher */}
        <div>
          {(!collapsed || isMobile) && (
            <p className="mb-1.5 px-3 font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9EB0B8]">
              Workspace
            </p>
          )}
          <div className="space-y-0.5">
            {workspaceNav.filter(canSee).map((item) =>
              renderNavLink(item, item.to === '/app/overview')
            )}
          </div>
        </div>

        {/* Active Module Sub-Navigation */}
        {isCompActive && (!collapsed || isMobile) && currentRole !== 'Fleet Manager' && (
          <div className="rounded-md border border-[#FCFBF8]/10 bg-[#29343A]/35 p-2">
            <p className="mb-1.5 px-2 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9CBB8]">
              Compensation Module
            </p>
            <div className="space-y-0.5">
              {compSubNav.map((item) =>
                renderNavLink(item, item.to === '/app/compensation')
              )}
            </div>
          </div>
        )}

        {isFleetActive && (!collapsed || isMobile) && currentRole !== 'Compensation Manager' && (
          <div className="rounded-md border border-[#FCFBF8]/10 bg-[#29343A]/35 p-2">
            <p className="mb-1.5 px-2 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9CBB8]">
              Fleet Module
            </p>
            <div className="space-y-0.5">
              {fleetSubNav.map((item) =>
                renderNavLink(item, item.to === '/app/fleet')
              )}
            </div>
          </div>
        )}

        {/* Shared Workspace */}
        <div>
          {(!collapsed || isMobile) && (
            <p className="mb-1.5 px-3 font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9EB0B8]">
              Shared Platform
            </p>
          )}
          <div className="space-y-0.5">
            {sharedNav.filter(canSee).map((item) => renderNavLink(item))}
          </div>
        </div>

        {/* Administration */}
        <div>
          {(!collapsed || isMobile) && (
            <p className="mb-1.5 px-3 font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9EB0B8]">
              Administration
            </p>
          )}
          <div className="space-y-0.5">
            {adminNav.filter(canSee).map((item) => renderNavLink(item))}
          </div>
        </div>
      </div>

      {/* Bottom Support + Demo User */}
      <div className="border-t border-[#FCFBF8]/10 p-3 space-y-1.5">
        {renderNavLink({ label: 'Help & Support', to: '/app/help', icon: HelpCircle })}
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-[12px] text-[#D9CBB8]/75 transition-colors hover:bg-[#FCFBF8]/8 hover:text-[#FCFBF8]"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#9EB0B8]" />
          {(!collapsed || isMobile) && <span>Public Landing Page</span>}
        </Link>

        <div className="mt-2 flex items-center gap-2.5 rounded-md bg-[#29343A]/45 px-2.5 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#B77D69]/25 text-[11px] font-bold text-[#FCFBF8] ring-1 ring-[#B77D69]/50">
            {currentUser.initials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-[#FCFBF8]">
                {currentUser.name}
              </p>
              <p className="truncate text-[10px] text-[#D9CBB8]/80">{currentRole}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F3EE] text-[#29343A]">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-[#3E515B] transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-[254px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#29343A]/50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-[272px] max-w-[85vw]"
            >
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-[margin] duration-200 ${
          collapsed ? 'lg:ml-[72px]' : 'lg:ml-[254px]'
        }`}
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#E4E2DC] bg-[#FCFBF8]/95 px-4 backdrop-blur-sm sm:px-6">
          {/* Left: Mobile Trigger + Breadcrumbs */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-2 text-[#3E515B] hover:bg-[#E7ECEB] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-[12px] sm:flex">
              {breadcrumbs.map((c, idx) => (
                <React.Fragment key={c.to}>
                  {idx > 0 && <span className="text-[#C7C4BC]">/</span>}
                  {idx === breadcrumbs.length - 1 ? (
                    <span className="font-semibold text-[#29343A] truncate max-w-[200px]">
                      {c.label}
                    </span>
                  ) : (
                    <Link
                      to={c.to}
                      className="text-[#667F8A] transition-colors hover:text-[#29343A]"
                    >
                      {c.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
            <span className="text-[13px] font-semibold text-[#29343A] sm:hidden truncate">
              {breadcrumbs[breadcrumbs.length - 1]?.label}
            </span>
          </div>

          {/* Right: Global Search, Date, Notifications, Profile/Role */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/80 px-2.5 py-1.5 text-[12px] text-[#667F8A] transition-colors hover:border-[#667F8A]/50 hover:bg-[#FCFBF8] sm:w-56 md:w-64"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-[#929995]" />
              <span className="hidden truncate sm:inline">Search platform records...</span>
              <kbd className="ml-auto hidden rounded border border-[#E4E2DC] bg-[#FCFBF8] px-1.5 py-0.5 font-ui text-[10px] text-[#929995] md:inline">
                Ctrl K
              </kbd>
            </button>

            <span className="hidden border-l border-[#E4E2DC] pl-3 font-ui text-[12px] text-[#929995] xl:inline">
              {todayFormatted}
            </span>

            {/* Notification Center */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-md p-2 text-[#3E515B] transition-colors hover:bg-[#E7ECEB]"
                aria-label="Open notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#B77D69]" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-80 overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] shadow-[0_16px_40px_rgba(41,52,58,0.14)] sm:w-96"
                  >
                    <div className="flex items-center justify-between border-b border-[#E4E2DC] px-4 py-3">
                      <span className="text-[13px] font-semibold text-[#29343A]">
                        Notifications ({unreadNotifs} unread)
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#667F8A] hover:text-[#29343A]"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 divide-y divide-[#E4E2DC]/70 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            navigate(n.targetPath);
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F5F3EE] ${
                            n.read ? 'opacity-70' : 'bg-[#FCFBF8]'
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              n.read ? 'bg-[#D9CBB8]' : 'bg-[#B77D69]'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-semibold text-[#29343A]">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#667F8A] line-clamp-2">
                              {n.description}
                            </p>
                            <p className="mt-1 font-ui text-[10px] text-[#929995]">
                              {n.module} · {n.timestamp}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile & Demo Role Switcher */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-2 py-1 text-left transition-colors hover:bg-[#F5F3EE]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded bg-[#3E515B] text-[11px] font-semibold text-[#FCFBF8]">
                  {currentUser.initials}
                </span>
                <div className="hidden text-left md:block">
                  <p className="text-[12px] font-semibold leading-tight text-[#29343A]">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] leading-tight text-[#667F8A]">
                    {currentRole}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#929995]" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] shadow-[0_16px_40px_rgba(41,52,58,0.14)]"
                  >
                    <div className="border-b border-[#E4E2DC] px-4 py-3">
                      <p className="text-[13px] font-semibold text-[#29343A]">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-[#667F8A]">{currentUser.email}</p>
                    </div>

                    <div className="border-b border-[#E4E2DC] p-2">
                      <p className="px-2 py-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929995]">
                        Switch Demo Role
                      </p>
                      {(
                        [
                          'Administrator',
                          'Compensation Manager',
                          'Fleet Manager',
                        ] as DemoRole[]
                      ).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            switchRole(role);
                            setProfileOpen(false);
                            if (
                              role === 'Compensation Manager' &&
                              location.pathname.startsWith('/app/fleet')
                            ) {
                              navigate('/app/compensation');
                            } else if (
                              role === 'Fleet Manager' &&
                              location.pathname.startsWith('/app/compensation')
                            ) {
                              navigate('/app/fleet');
                            }
                          }}
                          className={`flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-[12px] transition-colors ${
                            currentRole === role
                              ? 'bg-[#E7ECEB] font-semibold text-[#29343A]'
                              : 'text-[#3E515B] hover:bg-[#F5F3EE]'
                          }`}
                        >
                          <span>{role}</span>
                          {currentRole === role && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#B77D69]" />
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="p-2">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/app/settings');
                        }}
                        className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-[12px] text-[#3E515B] hover:bg-[#F5F3EE]"
                      >
                        <Settings className="h-3.5 w-3.5 text-[#667F8A]" />
                        Workspace Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/app/help');
                        }}
                        className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-[12px] text-[#3E515B] hover:bg-[#F5F3EE]"
                      >
                        <HelpCircle className="h-3.5 w-3.5 text-[#667F8A]" />
                        Demo Guide &amp; Support
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Secondary Horizontal Module Quick-Bar on Mobile / Tablet when inside a module */}
        {(isCompActive || isFleetActive) && (
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E4E2DC] bg-[#FCFBF8] px-4 py-1.5 lg:hidden">
            {(isCompActive ? compSubNav : fleetSubNav).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/app/compensation' || item.to === '/app/fleet'}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#3E515B] text-[#FCFBF8]'
                      : 'text-[#667F8A] hover:bg-[#E7ECEB]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}

        {/* Active Page Canvas */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Global Cross-Platform Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
            role="dialog"
            aria-modal="true"
            aria-label="Global platform search"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-[#29343A]/45 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-2xl overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] shadow-[0_24px_60px_rgba(41,52,58,0.22)]"
            >
              <div className="flex items-center gap-3 border-b border-[#E4E2DC] px-4 py-3.5">
                <Search className="h-4 w-4 text-[#667F8A]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search employees, vehicles, work orders, suppliers, batches..."
                  className="flex-1 bg-transparent text-[14px] text-[#29343A] placeholder:text-[#929995] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-[11px] text-[#929995] hover:text-[#29343A]"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded border border-[#E4E2DC] px-1.5 py-0.5 text-[11px] text-[#929995]"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-3">
                {!searchResults ? (
                  <div className="px-3 py-6 text-center">
                    <p className="text-[13px] font-medium text-[#3E515B]">
                      Search across Employee Compensation &amp; Fleet Management
                    </p>
                    <p className="mt-1 text-[12px] text-[#929995]">
                      Try typing "Daniel", "Volvo", "VEH-204", "WO-701", "Northstar", or "BATCH"
                    </p>
                  </div>
                ) : searchResults.total === 0 ? (
                  <div className="px-3 py-8 text-center text-[13px] text-[#929995]">
                    No matching records found for "{searchQuery}".
                  </div>
                ) : (
                  <div className="space-y-4">
                    {searchResults.employees.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929995]">
                          Employees
                        </p>
                        {searchResults.employees.map((e) => (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              navigate(`/app/compensation/employees/${e.id}`);
                            }}
                            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] hover:bg-[#E7ECEB]/60"
                          >
                            <div>
                              <span className="font-medium text-[#29343A]">{e.fullName}</span>
                              <span className="ml-2 text-[12px] text-[#667F8A]">
                                {e.position} · {e.department}
                              </span>
                            </div>
                            <span className="font-ui text-[11px] text-[#929995]">{e.id}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.batches.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929995]">
                          Compensation Batches
                        </p>
                        {searchResults.batches.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              navigate('/app/compensation/approvals');
                            }}
                            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] hover:bg-[#E7ECEB]/60"
                          >
                            <span className="font-medium text-[#29343A]">{b.title}</span>
                            <span className="font-ui text-[11px] text-[#B77D69]">{b.id} · {b.status}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.vehicles.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929995]">
                          Vehicles
                        </p>
                        {searchResults.vehicles.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              navigate(`/app/fleet/vehicles/${v.id}`);
                            }}
                            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] hover:bg-[#E7ECEB]/60"
                          >
                            <div>
                              <span className="font-medium text-[#29343A]">
                                {v.registrationNumber}
                              </span>
                              <span className="ml-2 text-[12px] text-[#667F8A]">
                                {v.make} {v.model}
                              </span>
                            </div>
                            <span className="font-ui text-[11px] text-[#929995]">{v.status}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.workOrders.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929995]">
                          Maintenance &amp; Work Orders
                        </p>
                        {searchResults.workOrders.map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              navigate('/app/fleet/work-orders');
                            }}
                            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] hover:bg-[#E7ECEB]/60"
                          >
                            <span className="truncate font-medium text-[#29343A]">
                              {w.issueSummary}
                            </span>
                            <span className="ml-2 shrink-0 font-ui text-[11px] text-[#B77D69]">
                              {w.id} · {w.status}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.suppliers.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929995]">
                          Suppliers &amp; Workshops
                        </p>
                        {searchResults.suppliers.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              navigate('/app/fleet/suppliers');
                            }}
                            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] hover:bg-[#E7ECEB]/60"
                          >
                            <span className="font-medium text-[#29343A]">{s.name}</span>
                            <span className="font-ui text-[11px] text-[#667F8A]">
                              {s.serviceCategory}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.reports.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 font-ui text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929995]">
                          Reports
                        </p>
                        {searchResults.reports.map((r) => (
                          <button
                            key={r.to}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              navigate(r.to);
                            }}
                            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] hover:bg-[#E7ECEB]/60"
                          >
                            <span className="font-medium text-[#29343A]">{r.label}</span>
                            <span className="font-ui text-[11px] text-[#929995]">Report</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
