import { useState, useRef, useEffect } from 'react';
import { Heart } from 'lucide-react';

export default function App() {
  const [noPosition, setNoPosition] = useState({ x: 50, y: 50 });
  const [yesScale, setYesScale] = useState(1);
  const [bounceActive, setBounceActive] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [evadeCount, setEvadeCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const autoMoveIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Much slower growth with lower cap
  const maxScale = 1.25;
  const getScaleIncrement = (count: number) => {
    // Very small increments: starts at 0.03, decreases gradually
    return Math.max(0.03 / (1 + count * 0.2), 0.008);
  };

  const moveNoButton = (isUserTriggered = false) => {
    if (!containerRef.current || !noButtonRef.current) return;

    const container = containerRef.current.getBoundingClientRect();
    const button = noButtonRef.current.getBoundingClientRect();

    // Calculate safe boundaries with padding
    const padding = 30;
    const safeWidth = container.width - button.width - (padding * 2);
    const safeHeight = container.height - button.height - (padding * 2);

    // Define exclusion zone around the centered Yes button + cloud
    // The Yes button is centered, so we need to avoid the center area
    const centerX = container.width / 2;
    const centerY = container.height / 2;
    const exclusionRadius = 140; // Larger radius to avoid Yes button and cloud area

    let newX, newY;
    let attempts = 0;
    const maxAttempts = 20;

    // Keep trying until we find a position outside the exclusion zone
    do {
      newX = Math.random() * safeWidth + padding;
      newY = Math.random() * safeHeight + padding;
      
      // Calculate distance from center (where Yes button is)
      const buttonCenterX = newX + button.width / 2;
      const buttonCenterY = newY + button.height / 2;
      const distanceFromCenter = Math.sqrt(
        Math.pow(buttonCenterX - centerX, 2) + 
        Math.pow(buttonCenterY - centerY, 2)
      );
      
      // If far enough from center, use this position
      if (distanceFromCenter > exclusionRadius) {
        break;
      }
      
      attempts++;
    } while (attempts < maxAttempts);

    setNoPosition({ x: newX, y: newY });

    // Only grow the Yes button when user triggers the dodge (no bounce animation)
    if (isUserTriggered) {
      const increment = getScaleIncrement(evadeCount);
      setYesScale((prev) => Math.min(prev + increment, maxScale));
      setEvadeCount((prev) => prev + 1);
    }
  };

  // Auto-move the No button continuously
  useEffect(() => {
    if (showSuccess) {
      if (autoMoveIntervalRef.current) {
        clearInterval(autoMoveIntervalRef.current);
      }
      return;
    }

    // Start auto-moving after a short delay
    const startDelay = setTimeout(() => {
      // Move immediately once
      moveNoButton(false);
      
      // Then set up interval for continuous movement
      autoMoveIntervalRef.current = setInterval(() => {
        moveNoButton(false);
      }, 2000); // Move every 2 seconds
    }, 1000);

    return () => {
      clearTimeout(startDelay);
      if (autoMoveIntervalRef.current) {
        clearInterval(autoMoveIntervalRef.current);
      }
    };
  }, [showSuccess]);

  const handleNoInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    moveNoButton(true); // User-triggered dodge
  };

  const handleYesClick = () => {
    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 overflow-hidden safe-area-padding">
        <div className="text-center space-y-6 animate-in fade-in zoom-in duration-700">
          <div className="text-8xl animate-bounce-slow">
            <Heart className="w-24 h-24 mx-auto fill-romantic-rose text-romantic-rose" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-romantic-deep">
            Yay! 💕
          </h1>
          <p className="text-xl md:text-2xl text-romantic-medium font-medium">
            It's a date! Can't wait! 🌹
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden safe-area-padding">
      <div className="w-full max-w-2xl mx-auto text-center space-y-12">
        {/* Header with hearts */}
        <div className="space-y-4">
          <div className="flex justify-center gap-3 text-romantic-rose animate-float">
            <Heart className="w-8 h-8 fill-current" />
            <Heart className="w-10 h-10 fill-current" />
            <Heart className="w-8 h-8 fill-current" />
          </div>
          
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-romantic-deep leading-tight px-4">
            Would you like to go out on a date on Valentine's Day?
          </h1>
        </div>

        {/* Interactive buttons container */}
        <div 
          ref={containerRef}
          className="relative w-full h-[400px] md:h-[500px]"
        >
          {/* Yes button with cloud - centered and stacked */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
            {/* Cloud bubble - only appears above Yes button */}
            <div 
              className={`relative mb-4 animate-bob pointer-events-none ${
                evadeCount > 0 ? 'opacity-100' : 'opacity-0'
              } transition-opacity duration-500`}
            >
              <div className="bg-romantic-cream px-6 py-3 rounded-full shadow-lg border-2 border-romantic-rose/20 relative">
                <p className="text-romantic-deep font-semibold text-sm md:text-base whitespace-nowrap">
                  pick me! pick me!
                </p>
                {/* Cloud tail pointing down to Yes button */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-romantic-cream border-b-2 border-r-2 border-romantic-rose/20 rotate-45" />
              </div>
            </div>

            {/* Yes button - grows smoothly without bounce */}
            <button
              onClick={handleYesClick}
              className="
                bg-romantic-rose text-white font-bold rounded-full
                shadow-xl hover:shadow-2xl
                hover:brightness-110 active:scale-95
                px-8 py-3 text-xl
              "
              style={{
                transform: `scale(${yesScale})`,
                transition: 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease, filter 0.3s ease',
              }}
            >
              Yes! 💖
            </button>
          </div>

          {/* No button (evasive) - avoids center area */}
          <button
            ref={noButtonRef}
            onPointerEnter={handleNoInteraction}
            onPointerDown={handleNoInteraction}
            onClick={handleNoInteraction}
            onTouchStart={handleNoInteraction}
            className="absolute bg-romantic-muted text-romantic-medium font-bold py-3 px-6 rounded-full
                     shadow-lg hover:shadow-xl
                     transition-all duration-200
                     active:scale-95 cursor-pointer text-sm md:text-base z-0"
            style={{
              left: `${noPosition.x}px`,
              top: `${noPosition.y}px`,
              transition: 'left 0.3s ease-out, top 0.3s ease-out, box-shadow 0.3s ease',
            }}
          >
            Try and catch me
          </button>
        </div>

        {/* Subtle hint */}
        {evadeCount > 3 && (
          <p className="text-romantic-medium text-sm md:text-base animate-in fade-in duration-500">
            The "No" button seems to be shy... 😊
          </p>
        )}
      </div>

      {/* Footer */}
      <footer className="absolute bottom-4 left-0 right-0 text-center text-sm text-romantic-medium/60">
        © 2026. Built with <Heart className="w-3 h-3 inline fill-romantic-rose text-romantic-rose" /> using{' '}
        <a 
          href="https://caffeine.ai" 
          target="_blank" 
          rel="noopener noreferrer"
          className="hover:text-romantic-rose transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
