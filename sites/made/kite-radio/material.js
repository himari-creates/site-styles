// Unit step response of a damped tuning needle, with time in seconds.
function needleResponse(seconds, damping=10, frequency=8) {
  const a=frequency*seconds
  return 1-Math.exp(-damping*seconds)*(Math.cos(a)+damping/frequency*Math.sin(a))
}
