
import { useCallback, useEffect, useState } from 'react';
import {
  Sun,
  Users,
  IndianRupee,
  Leaf,
  Zap,
  ArrowUpRight,
  Calculator,
  BookOpen
} from 'lucide-react';
import { Link } from 'react-router-dom';

import api from '../services/api';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';

const money = n =>
  new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0
  }).format(n || 0);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();

  // Fetch live community figures from MongoDB.
  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/dashboard/community');

      setStats(response.data);
      setError('');
    } catch (err) {
      setError(
        'Unable to load community statistics. Please check your server connection.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    // Refresh when the user returns to this browser tab.
    const handleFocus = () => fetchStats();

    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchStats]);

  const s = stats || {
    households: 0,
    estimateCount: 0,
    estimatedCapacityKw: 0,
    monthlySavings: 0,
    monthlyGeneration: 0,
    monthlyCo2Avoided: 0
  };

  return (
    <div className="page">

      {/* Welcome section */}
      <section className="welcome-row">
        <div>
          <div className="eyebrow green-text">
            COMMUNITY OVERVIEW
          </div>

          <h1>Community Renewable Energy Portal</h1>

          <p>
            See how local action can create a cleaner energy future.
          </p>
        </div>

        <Link className="btn btn-primary" to="/estimator">
          <Calculator size={17} />
          Calculate my savings
        </Link>
      </section>

      {error && <div className="notice">{error}</div>}

      {/* Live community statistics */}
      <section className="stats-grid">

        <StatCard
          label="Community households"
          value={money(s.households)}
          note="Registered members, including demo accounts"
          icon={Users}
        />

        <StatCard
          label="Estimated clean energy"
          value={`${money(s.monthlyGeneration)} kWh`}
          note="Combined monthly generation estimate"
          icon={Zap}
          tone="blue"
        />

        <StatCard
          label="Monthly bill savings"
          value={`₹${money(s.monthlySavings)}`}
          note="Combined monthly savings estimate"
          icon={IndianRupee}
          tone="gold"
        />

        <StatCard
          label="CO₂ avoided / month"
          value={`${money(s.monthlyCo2Avoided)} kg`}
          note="Estimated emissions avoided"
          icon={Leaf}
          tone="mint"
        />

      </section>

      {/* Community impact */}
      <section className="content-grid">

        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                COMMUNITY PROGRESS
              </span>

              <h2>Renewable energy participation</h2>
            </div>

            <span className="pill">
              Live database
            </span>
          </div>

          <div className="impact-number">
            {loading ? '...' : money(s.households)}
            <small> members</small>
          </div>

          <p>
            Residents registered in the community renewable energy portal.
            Each new member registration automatically updates this count.
          </p>

          <div className="impact-line">
            <span>Saved estimates</span>
            <b>{money(s.estimateCount)}</b>
          </div>

          <div className="impact-line">
            <span>Community</span>
            <b>{user?.community || 'Green Community'}</b>
          </div>

          <div className="impact-line">
            <span>Estimated solar capacity</span>
            <b>{s.estimatedCapacityKw} kW</b>
          </div>

          <p className="chart-footnote">
            Figures are calculated from the latest saved estimate
            of each member. Demo accounts and sample estimates are
            included for project demonstration.
          </p>
        </div>

        <div className="panel impact-panel">
          <span className="eyebrow">
            YOUR COMMUNITY IMPACT
          </span>

          <h2>Small steps add up.</h2>

          <div className="impact-number">
            ₹{money(s.monthlySavings)}
            <small> / month</small>
          </div>

          <p>
            Combined estimated monthly electricity bill savings
            across participating households.
          </p>

          <div className="impact-line">
            <span>Monthly energy generation</span>
            <b>{money(s.monthlyGeneration)} kWh</b>
          </div>

          <div className="impact-line">
            <span>Monthly CO₂ avoided</span>
            <b>{money(s.monthlyCo2Avoided)} kg</b>
          </div>

          <Link to="/history" className="text-link">
            View estimate history <ArrowUpRight size={15} />
          </Link>
        </div>

      </section>

      {/* Get started */}
      <section className="bottom-grid">

        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">GET STARTED</span>
              <h2>Take your next step</h2>
            </div>
          </div>

          <div className="action-list">

            <Link to="/awareness" className="action-item">
              <div className="action-icon">
                <BookOpen />
              </div>

              <div>
                <b>Explore renewable resources</b>
                <span>
                  Understand solar, wind, biomass and hydro.
                </span>
              </div>

              <ArrowUpRight />
            </Link>

            <Link to="/estimator" className="action-item">
              <div className="action-icon">
                <Calculator />
              </div>

              <div>
                <b>Estimate your savings</b>
                <span>
                  Get a quick, transparent rooftop solar estimate.
                </span>
              </div>

              <ArrowUpRight />
            </Link>

          </div>
        </div>

        <div className="panel scheme-callout">
          <div className="scheme-icon">
            <Sun />
          </div>

          <span className="eyebrow">
            GOVERNMENT SUPPORT
          </span>

          <h2>Know the schemes available.</h2>

          <p>
            Review rooftop solar guidance and current eligibility
            requirements before making a decision.
          </p>

          <Link to="/awareness#schemes" className="text-link">
            Explore scheme guide <ArrowUpRight size={15} />
          </Link>
        </div>

      </section>

    </div>
  );
}
