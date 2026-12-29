import { motion } from 'framer-motion';
export default function PageLoader() {
    return (<div className="fixed inset-0 flex items-center justify-center bg-background z-50">
      <motion.div className="flex flex-col items-center gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        {/* Animated Logo Mark */}
        <div className="relative w-16 h-16">
          <motion.div className="absolute inset-0 rounded-full border-2 border-secondary" animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}/>
          <motion.div className="absolute inset-2 rounded-full border border-gold" animate={{ rotate: -360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}/>
          <div className="absolute inset-0 flex items-center justify-center">
            <span style={{ fontFamily: 'Cormorant Garamond, serif', color: '#C8A24F', fontSize: '1.25rem', fontWeight: 500 }}>
              SH
            </span>
          </div>
        </div>

        {/* Brand Name */}
        <motion.p className="text-caption tracking-widest uppercase" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}>
          Moonbuy
        </motion.p>
      </motion.div>
    </div>);
}
