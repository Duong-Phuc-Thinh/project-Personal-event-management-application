import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Star {
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
}

interface MouseOffset {
  x: number;
  y: number;
}

const NotFoundPage = () => {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState<MouseOffset>({ x: 0, y: 0 });
  const [stars, setStars] = useState<Star[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const newStars: Star[] = Array.from({ length: 100 }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 3 + 0.5,
      delay: Math.random() * 3,
      duration: Math.random() * 2 + 2,
    }));
    setStars(newStars);
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const x = (event.clientX / window.innerWidth - 0.5) * 30;
    const y = (event.clientY / window.innerHeight - 0.5) * 30;
    setMousePosition({ x, y });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      style={{
        minHeight: '100vh',
        background: '#0a0e27',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(5deg); }
        }

        @keyframes glow {
          0%, 100% {
            text-shadow: 0 0 40px rgba(99, 102, 241, 0.8),
                         0 0 80px rgba(139, 92, 246, 0.6),
                         0 0 120px rgba(168, 85, 247, 0.4);
          }
          50% {
            text-shadow: 0 0 60px rgba(99, 102, 241, 1),
                         0 0 100px rgba(139, 92, 246, 0.8),
                         0 0 140px rgba(168, 85, 247, 0.6);
          }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }

        .button-hover {
          position: relative;
          overflow: hidden;
          transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                      box-shadow 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .button-hover::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.3);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        .button-hover:hover::before {
          width: 300px;
          height: 300px;
        }

        .button-hover:hover {
          transform: translateY(-3px);
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.6);
        }

        .glitch {
          position: relative;
        }

        .glitch::before,
        .glitch::after {
          content: '404';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          opacity: 0.8;
        }

        .glitch::before {
          animation: glitch-1 0.3s infinite;
          color: #6366f1;
          z-index: -1;
        }

        .glitch::after {
          animation: glitch-2 0.3s infinite;
          color: #a855f7;
          z-index: -2;
        }

        @keyframes glitch-1 {
          0% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
          100% { transform: translate(0); }
        }

        @keyframes glitch-2 {
          0% { transform: translate(0); }
          20% { transform: translate(2px, -2px); }
          40% { transform: translate(2px, 2px); }
          60% { transform: translate(-2px, -2px); }
          80% { transform: translate(-2px, 2px); }
          100% { transform: translate(0); }
        }

        @keyframes orbit {
          from { transform: rotate(0deg) translateX(120px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(120px) rotate(-360deg); }
        }
      `}</style>

      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background:
            'radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.2) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.2) 0%, transparent 50%)',
          zIndex: 1,
        }}
      />

      {stars.map((star, index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            background: 'white',
            borderRadius: '50%',
            boxShadow: `0 0 ${star.size * 2}px rgba(255,255,255,0.8)`,
            animation: `twinkle ${star.duration}s ${star.delay}s infinite`,
            zIndex: 2,
          }}
        />
      ))}

      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 3,
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: '15px',
              height: '15px',
              background: `linear-gradient(135deg, ${i === 0 ? '#6366f1' : i === 1 ? '#8b5cf6' : '#a855f7'}, ${
                i === 0 ? '#8b5cf6' : i === 1 ? '#a855f7' : '#ec4899'
              })`,
              borderRadius: '50%',
              boxShadow: `0 0 20px ${i === 0 ? '#6366f1' : i === 1 ? '#8b5cf6' : '#a855f7'}`,
              animation: `orbit ${8 + i * 2}s linear infinite`,
              animationDelay: `${i * 2}s`,
            }}
          />
        ))}
      </div>

      <div
        style={{
          textAlign: 'center',
          color: 'white',
          zIndex: 10,
          transform: `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px)`,
          transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          opacity: mounted ? 1 : 0,
          animation: 'slideUp 1s ease-out',
        }}
      >
        <div
          className="glitch"
          style={{
            fontSize: '200px',
            fontWeight: 900,
            lineHeight: 1,
            marginBottom: '30px',
            background: 'linear-gradient(45deg, #6366f1, #8b5cf6, #a855f7, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundSize: '300% 300%',
            animation: 'glow 3s ease-in-out infinite, float 6s ease-in-out infinite',
            letterSpacing: '10px',
          }}
        >
          404
        </div>

        <div
          style={{
            marginBottom: '40px',
            fontSize: '80px',
            animation: 'float 4s ease-in-out infinite',
            filter: 'drop-shadow(0 0 20px rgba(99, 102, 241, 0.6))',
          }}
        >
          👨‍🚀
        </div>

        <h1
          style={{
            fontSize: '48px',
            fontWeight: 700,
            marginBottom: '20px',
            background: 'linear-gradient(90deg, #fff, #a855f7, #fff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundSize: '200% 200%',
            animation: 'slideUp 1s ease-out 0.2s backwards',
          }}
        >
          Lạc Vào Vũ Trụ
        </h1>

        <p
          style={{
            fontSize: '20px',
            marginBottom: '50px',
            opacity: 0.85,
            maxWidth: '600px',
            margin: '0 auto 50px',
            lineHeight: 1.8,
            color: '#cbd5e1',
            animation: 'slideUp 1s ease-out 0.4s backwards',
          }}
        >
          Trang bạn đang tìm kiếm đã biến mất vào không gian bao la.
          <br />
          Có vẻ như nó đang trôi dạt ở một thiên hà xa xôi...
        </p>

        <div
          style={{
            display: 'flex',
            gap: '20px',
            justifyContent: 'center',
            animation: 'slideUp 1s ease-out 0.6s backwards',
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            className="button-hover"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white',
              border: 'none',
              padding: '18px 45px',
              fontSize: '18px',
              fontWeight: 700,
              borderRadius: '50px',
              cursor: 'pointer',
              boxShadow: '0 10px 40px rgba(99, 102, 241, 0.4)',
              position: 'relative',
              zIndex: 1,
            }}
          >
            🏠 Trở Về Nhà
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="button-hover"
            style={{
              background: 'transparent',
              color: 'white',
              border: '2px solid rgba(139, 92, 246, 0.5)',
              padding: '18px 45px',
              fontSize: '18px',
              fontWeight: 700,
              borderRadius: '50px',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              position: 'relative',
              zIndex: 1,
            }}
          >
            ← Quay Lại
          </button>
        </div>

        <div
          style={{
            marginTop: '70px',
            fontSize: '14px',
            opacity: 0.5,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            animation: 'slideUp 1s ease-out 0.8s backwards',
          }}
        >
          <p>Error Code: 404 • Page Not Found</p>
        </div>
      </div>

      {[1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: `${200 + i * 100}px`,
            height: `${200 + i * 100}px`,
            border: '1px solid rgba(139, 92, 246, 0.1)',
            borderRadius: '50%',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            animation: `pulse ${4 + i}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
            zIndex: 1,
          }}
        />
      ))}
    </div>
  );
};

export default NotFoundPage;
