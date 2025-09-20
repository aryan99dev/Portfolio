import React from 'react'

const Grain = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <div className="absolute inset-0 bg-[url('/noise.gif')] opacity-[0.03] mix-blend-mode-multiply " />
      <div className="absolute inset-0 bg-gradient-to-t from-[#242424]/5 to-[#020202]/5" />
    </div>
  )
}

export default Grain