import React, { useState, useRef, useEffect } from 'react';
import { Terminal, ChevronUp, ChevronDown, Activity } from 'lucide-react';

export default function LiveEventFeed({ events = [], isOpen, setIsOpen }) {
  const [filterStage, setFilterStage] = useState('ALL');
  const feedEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events, isOpen]);

  const filteredEvents = filterStage === 'ALL'
    ? events
    : events.filter(e => e.stage?.toUpperCase() === filterStage.toUpperCase());

  const getStageColor = (stage) => {
    switch (stage?.toUpperCase()) {
      case 'INTAKE':
      case 'MAP':
      case 'REPAIR': return '#00D4FF';
      case 'REPRODUCE':
      case 'COMPETE':
      case 'VERIFY': return '#00FF88';
      case 'DISCOVER': return '#FFA500';
      case 'PROVE':
      case 'REMEMBER': return '#A855F7';
      case 'ERROR': return '#FF3B6E';
      default: return '#00D4FF';
    }
  };

  const latestEvent = events.length > 0 ? events[events.length - 1] : null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: '260px',
      right: 0,
      background: 'rgba(3, 7, 18, 0.98)',
      backdropFilter: 'blur(16px)',
      borderTop: '1px solid rgba(0, 212, 255, 0.25)',
      zIndex: 40,
      transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
    }}>
      {/* Top Bar / Collapsed Preview Bar */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 20px',
          background: 'rgba(6, 12, 26, 0.95)',
          borderBottom: isOpen ? '1px solid rgba(0, 212, 255, 0.12)' : 'none',
          fontSize: '0.72rem',
          fontFamily: 'JetBrains Mono',
          cursor: 'pointer'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#00D4FF', fontWeight: 700, flexShrink: 0 }}>
            <Terminal size={13} />
            <span>SOC FEED</span>
            <span style={{ fontSize: '0.58rem', background: 'rgba(0, 212, 255, 0.15)', padding: '1px 5px', borderRadius: '3px' }}>
              {events.length}
            </span>
          </div>

          {/* Latest Event Marquee / Preview when collapsed */}
          {latestEvent && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.68rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <span style={{ color: getStageColor(latestEvent.stage), fontWeight: 700 }}>
                [{latestEvent.stage}]
              </span>
              <span>{latestEvent.status_emoji}</span>
              <span style={{ color: '#fff' }}>{latestEvent.description}</span>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {isOpen && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }} onClick={(e) => e.stopPropagation()}>
              {['ALL', 'INTAKE', 'DISCOVER', 'REASON', 'COMPETE', 'VERIFY'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilterStage(f)}
                  style={{
                    background: filterStage === f ? 'rgba(0, 212, 255, 0.25)' : 'transparent',
                    border: filterStage === f ? '1px solid #00D4FF' : '1px solid transparent',
                    color: filterStage === f ? '#00D4FF' : '#64748b',
                    fontSize: '0.58rem',
                    padding: '1px 5px',
                    borderRadius: '2px',
                    cursor: 'pointer',
                    fontFamily: 'JetBrains Mono'
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#00D4FF', fontSize: '0.68rem', fontWeight: 600 }}>
            <span>{isOpen ? 'COLLAPSE' : 'EXPAND TERMINAL'}</span>
            {isOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </div>
        </div>
      </div>

      {/* Expanded Terminal Output Body */}
      {isOpen && (
        <div style={{
          height: '130px',
          overflowY: 'auto',
          padding: '8px 20px',
          fontFamily: 'JetBrains Mono',
          fontSize: '0.7rem',
          lineHeight: '1.5'
        }}>
          {filteredEvents.length === 0 ? (
            <div style={{ color: '#64748b', fontStyle: 'italic', padding: '6px 0' }}>
              System listening. Ready to stream telemetry events...
            </div>
          ) : (
            filteredEvents.map((e, idx) => {
              const stageColor = getStageColor(e.stage);
              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '1px 0' }}>
                  <span style={{ color: '#64748b', minWidth: '60px', fontSize: '0.65rem' }}>
                    {e.timestamp ? e.timestamp.slice(11, 19) : '00:00:00'}
                  </span>
                  <span style={{ color: '#A855F7', minWidth: '35px' }}>
                    #{e.seq}
                  </span>
                  <span style={{
                    color: stageColor,
                    minWidth: '80px',
                    fontWeight: 700,
                    textTransform: 'uppercase'
                  }}>
                    [{e.stage}]
                  </span>
                  <span style={{ color: '#94a3b8', minWidth: '95px' }}>
                    {e.component}:
                  </span>
                  <span style={{ marginRight: '3px' }}>{e.status_emoji}</span>
                  <span style={{ color: '#f1f5f9', flex: 1 }}>
                    {e.description}
                  </span>
                </div>
              );
            })
          )}
          <div ref={feedEndRef} />
        </div>
      )}
    </div>
  );
}
