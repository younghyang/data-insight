import React from 'react';

export function CampaignReviewTemplate() {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
      padding: '32px',
      borderRadius: '16px',
      borderLeft: '5px solid #6366F1',
      marginBottom: '20px',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{
          margin: '0 0 8px 0',
          fontSize: '28px',
          fontWeight: 700,
          color: '#1E293B',
          lineHeight: 1.2
        }}>
          📊 Campaign Performance Review
        </h2>
        <p style={{ margin: 0, color: '#64748B', fontSize: '16px' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Campaign Name */}
      <div style={{
        background: 'white',
        padding: '24px',
        borderRadius: '12px',
        marginBottom: '20px'
      }}>
        <h3 style={{
          margin: '0 0 12px 0',
          fontSize: '18px',
          fontWeight: 600,
          color: '#1E293B'
        }}>
          🎯 Campaign Name
        </h3>
        <input
          type="text"
          placeholder="Enter campaign name..."
          defaultValue="Enter campaign name..."
          style={{
            width: '100%',
            padding: '12px 16px',
            background: '#F8FAFC',
            borderRadius: '8px',
            color: '#94A3B8',
            fontSize: '16px',
            border: 'none',
            outline: 'none',
            fontFamily: 'inherit'
          }}
          onFocus={(e) => {
            if (e.target.value === 'Enter campaign name...') {
              e.target.value = '';
              e.target.style.color = '#1E293B';
            }
          }}
          onBlur={(e) => {
            if (!e.target.value.trim()) {
              e.target.value = 'Enter campaign name...';
              e.target.style.color = '#94A3B8';
            }
          }}
          onChange={(e) => {
            e.target.style.color = '#1E293B';
          }}
        />
      </div>

      {/* Performance Scorecard */}
      <div style={{
        background: 'white',
        padding: '24px',
        borderRadius: '12px',
        marginBottom: '20px'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          fontSize: '18px',
          fontWeight: 600,
          color: '#1E293B'
        }}>
          📈 Performance Scorecard
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px'
        }}>
          {/* Metric cards */}
          {[
            { label: 'Impressions', color: '#10B981', bg: '#F0FDF4', textColor: '#064E3B' },
            { label: 'Clicks', color: '#3B82F6', bg: '#EFF6FF', textColor: '#1E3A8A' },
            { label: 'CTR %', color: '#F59E0B', bg: '#FEF3C7', textColor: '#78350F' },
            { label: 'Conversions', color: '#EC4899', bg: '#FCE7F3', textColor: '#831843' }
          ].map((metric, idx) => (
            <MetricCard key={idx} {...metric} />
          ))}
          
          {/* ROAS spans 2 columns */}
          <div style={{
            padding: '16px',
            background: '#F3E8FF',
            borderRadius: '10px',
            borderLeft: '4px solid #A855F7',
            gridColumn: 'span 2'
          }}>
            <div style={{
              fontSize: '13px',
              color: '#9333EA',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '8px'
            }}>
              ROAS
            </div>
            <MetricInput color="#581C87" />
          </div>
        </div>
      </div>

      {/* What's Working */}
      <TextSection
        title="🔥 What's Working"
        placeholder="• Add winning strategies here..."
        bgColor="#ECFDF5"
        borderColor="#10B981"
      />

      {/* What Needs Improvement */}
      <TextSection
        title="⚠️ What Needs Improvement"
        placeholder="• Identify gaps and challenges..."
        bgColor="#FEF2F2"
        borderColor="#EF4444"
      />

      {/* Next Optimizations */}
      <TextSection
        title="🚀 Next Optimizations"
        placeholder="• List optimization experiments..."
        bgColor="#EFF6FF"
        borderColor="#3B82F6"
      />

      {/* Star Rating */}
      <div style={{
        background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
        padding: '20px 24px',
        borderRadius: '12px',
        color: 'white',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: '14px',
          marginBottom: '8px',
          fontWeight: 500
        }}>
          Overall Campaign Rating
        </div>
        <StarRating />
      </div>
    </div>
  );
}

// Helper Components
function MetricCard({ label, color, bg, textColor }: {
  label: string;
  color: string;
  bg: string;
  textColor: string;
}) {
  return (
    <div style={{
      padding: '16px',
      background: bg,
      borderRadius: '10px',
      borderLeft: `4px solid ${color}`
    }}>
      <div style={{
        fontSize: '13px',
        color: color,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginBottom: '8px'
      }}>
        {label}
      </div>
      <MetricInput color={textColor} />
    </div>
  );
}

function MetricInput({ color }: { color: string }) {
  return (
    <input
      type="text"
      placeholder="___________"
      defaultValue="___________"
      style={{
        width: '100%',
        border: 'none',
        outline: 'none',
        background: 'transparent',
        fontFamily: 'inherit',
        fontSize: '24px',
        fontWeight: 700,
        color: '#94A3B8'
      }}
      onFocus={(e) => {
        if (e.target.value.includes('___')) {
          e.target.value = '';
          e.target.style.color = color;
        }
      }}
      onBlur={(e) => {
        if (!e.target.value.trim()) {
          e.target.value = '___________';
          e.target.style.color = '#94A3B8';
        }
      }}
      onChange={(e) => {
        e.target.style.color = color;
      }}
    />
  );
}

function TextSection({ title, placeholder, bgColor, borderColor }: {
  title: string;
  placeholder: string;
  bgColor: string;
  borderColor: string;
}) {
  return (
    <div style={{
      background: 'white',
      padding: '24px',
      borderRadius: '12px',
      marginBottom: '20px'
    }}>
      <h3 style={{
        margin: '0 0 12px 0',
        fontSize: '18px',
        fontWeight: 600,
        color: '#1E293B'
      }}>
        {title}
      </h3>
      <div style={{
        padding: '16px',
        background: bgColor,
        borderRadius: '8px',
        borderLeft: `4px solid ${borderColor}`
      }}>
        <textarea
          placeholder={placeholder}
          defaultValue={placeholder}
          style={{
            width: '100%',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontFamily: 'inherit',
            color: '#94A3B8',
            fontSize: '15px',
            lineHeight: 1.6,
            resize: 'none',
            minHeight: '60px'
          }}
          onFocus={(e) => {
            if (e.target.value === placeholder) {
              e.target.value = '';
              e.target.style.color = '#1E293B';
            }
          }}
          onBlur={(e) => {
            if (!e.target.value.trim()) {
              e.target.value = placeholder;
              e.target.style.color = '#94A3B8';
            }
          }}
          onChange={(e) => {
            e.target.style.height = 'auto';
            e.target.style.height = e.target.scrollHeight + 'px';
            e.target.style.color = '#1E293B';
          }}
        />
      </div>
    </div>
  );
}

function StarRating() {
  const [rating, setRating] = React.useState(0);
  const [hover, setHover] = React.useState(0);

  return (
    <div
      style={{
        fontSize: '32px',
        letterSpacing: '6px',
        cursor: 'pointer',
        userSelect: 'none'
      }}
      onMouseLeave={() => setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          style={{
            color: star <= (hover || rating) ? '#FBBF24' : '#D1D5DB',
            transition: 'color 0.2s'
          }}
          onMouseEnter={() => setHover(star)}
          onClick={() => setRating(star)}
        >
          ★
        </span>
      ))}
    </div>
  );
}
