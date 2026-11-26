import { motion } from 'framer-motion';

interface AIAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isThinking?: boolean;
  isSearching?: boolean;
  showStatus?: boolean;
  className?: string;
}

export default function AIAvatar({ 
  size = 'md', 
  isThinking = false, 
  isSearching = false,
  showStatus = false,
  className = ''
}: AIAvatarProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const ringClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const isActive = isThinking || isSearching;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Outer animated ring */}
      {isActive && (
        <motion.div
          className={`absolute ${ringClasses[size]} rounded-full`}
          style={{
            background: 'linear-gradient(135deg, #32b5f7, #06b6d4, #8b5cf6, #32b5f7)',
            backgroundSize: '300% 300%',
          }}
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      )}

      {/* Main avatar container */}
      <motion.div
        className={`relative ${sizeClasses[size]} rounded-full flex items-center justify-center overflow-hidden z-10`}
        style={{
          background: isActive 
            ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
            : 'linear-gradient(135deg, #32b5f7 0%, #0ea5e9 50%, #06b6d4 100%)',
          boxShadow: isActive 
            ? '0 0 20px rgba(50, 181, 247, 0.4)'
            : '0 4px 15px rgba(50, 181, 247, 0.25)',
        }}
      >
        {/* Abstract Core Design */}
        <div className="relative w-1/2 h-1/2">
            {/* Central Hexagon/Orb */}
            <motion.div
                className="absolute inset-0 bg-white rounded-sm rotate-45"
                animate={isActive ? {
                    scale: [1, 0.8, 1],
                    opacity: [0.8, 1, 0.8],
                    rotate: [45, 225, 405]
                } : {
                    scale: 1,
                    opacity: 0.9,
                    rotate: 45
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
            
            {/* Orbiting particles if active */}
            {isActive && (
                <>
                    <motion.div 
                        className="absolute w-full h-full border border-white/50 rounded-full"
                        animate={{ scale: [1, 1.5], opacity: [1, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                </>
            )}

            {/* Simple static icon if idle */}
            {!isActive && (
                 <div className="absolute inset-0 flex items-center justify-center text-white">
                    <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                 </div>
            )}
        </div>

        {/* Shine effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent"
          initial={{ x: '-100%', y: '100%' }}
          animate={{ x: '100%', y: '-100%' }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatDelay: 3,
            ease: 'easeInOut',
          }}
        />
      </motion.div>

      {/* Status indicator dot */}
      {showStatus && (
        <motion.div
          className={`absolute bottom-0 right-0 z-20 ${size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'} rounded-full border-2 border-white`}
          style={{
            backgroundColor: isSearching ? '#f59e0b' : isThinking ? '#8b5cf6' : '#10b981',
          }}
          animate={isActive ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </div>
  );
}

// Minimal avatar for messages
export function AIAvatarMinimal({ 
  isThinking = false, 
  isSearching = false,
  className = ''
}: { 
  isThinking?: boolean; 
  isSearching?: boolean;
  className?: string;
}) {
  const isActive = isThinking || isSearching;

  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-sky-400 to-blue-600 ${className}`}>
      {/* Abstract Icon */}
      <motion.div 
        className="w-3 h-3 bg-white rotate-45 rounded-[1px]"
        animate={isActive ? {
            rotate: [45, 225],
            scale: [1, 0.8, 1]
        } : {}}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Pulse ring */}
      {isActive && (
          <motion.div 
            className="absolute inset-0 border-2 border-white/30 rounded-full"
            animate={{ scale: [0.8, 1.2], opacity: [1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
      )}
    </div>
  );
}

// Large avatar for empty chat state
export function AIAvatarLarge({ 
  className = ''
}: { 
  className?: string;
}) {
  return (
    <div className={`relative flex justify-center items-center ${className}`}>
      {/* Background Glows */}
      <motion.div
        className="absolute w-32 h-32 bg-blue-400/20 rounded-full blur-xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Main Container */}
      <div className="relative w-24 h-24 bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/30 overflow-hidden">
        
        {/* Abstract Core */}
        <motion.div 
            className="w-8 h-8 bg-white rotate-45 rounded-md shadow-[0_0_20px_rgba(255,255,255,0.6)]"
            animate={{ 
                rotate: [45, 225, 405],
                scale: [1, 0.9, 1]
            }}
            transition={{ 
                rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                scale: { duration: 3, repeat: Infinity, ease: "easeInOut" }
            }}
        />

        {/* Orbiting Elements */}
        <motion.div 
            className="absolute w-16 h-16 border border-white/30 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_5px_white]" />
        </motion.div>

        <motion.div 
            className="absolute w-12 h-12 border border-white/20 rounded-full"
            animate={{ rotate: -360 }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        >
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-sky-200 rounded-full" />
        </motion.div>

        {/* Shine */}
         <motion.div
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"
          initial={{ x: '-100%', y: '100%' }}
          animate={{ x: '100%', y: '-100%' }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatDelay: 1,
            ease: 'easeInOut',
          }}
        />
      </div>
    </div>
  );
}
