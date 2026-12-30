import { useEffect, useRef } from 'react'
export default function CustomCursor() {
  const ref = useRef()
  useEffect(() => {
    if (!matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
    const dot = ref.current
    function move(e) {
      dot.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'
      dot.classList.toggle('hover', !!e.target.closest('button,a,select,summary'))
      dot.style.opacity = e.target.closest('input,textarea,canvas') ? '0' : '1'
    }
    const hide = () => (dot.style.opacity = '0')
    window.addEventListener('mousemove', move)
    document.addEventListener('mouseleave', hide)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseleave', hide)
    }
  }, [])
  return <div className="cursor" ref={ref} />
}
