import { motion } from 'framer-motion'
export default function SectionTitle({ number, title, caption }) {
  return (
    <div className="section-title">
      <span className="label">
        <i className="slashes" />
        {number} / {caption}
      </span>
      <h2>
        {title.split(' ').map((word, i) => (
          <span
            key={i}
            style={{
              overflow: 'hidden',
              display: 'inline-block',
              verticalAlign: 'bottom',
              paddingBottom: '.08em',
            }}
          >
            <motion.span
              initial={{ y: '106%' }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, delay: 0.08 * i, ease: [0.2, 0.6, 0.24, 1] }}
              style={{ display: 'block' }}
            >
              {word}&nbsp;
            </motion.span>
          </span>
        ))}
      </h2>
    </div>
  )
}
