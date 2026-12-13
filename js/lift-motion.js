// Normalised visual simulation. Zero is the lower stop, one the upper stop.
export function homeStroke(start) {
  const peak = Math.max(start, 0.38);
  const liftTime = start < peak ? 310 : 0;
  const fallTime = 490 * Math.sqrt(peak);
  return (elapsed) => {
    // A queued animation frame can carry a timestamp just before the click.
    if (elapsed < 0) return { position: start };
    if (elapsed < liftTime) {
      const t = elapsed / liftTime;
      return { position: start + ((peak - start) * (1 - Math.cos(Math.PI * t))) / 2 };
    }
    const age = elapsed - liftTime - fallTime;
    if (age < 0) {
      const t = (elapsed - liftTime) / fallTime;
      return { position: peak * (1 - t * t), falling: true };
    }
    // First compress the buffers, then rebound twice with decreasing height.
    const rebound = Math.max(0, age - 55);
    return {
      age,
      position:
        age < 450 ? 0.068 * Math.sqrt(peak) * Math.exp(-rebound / 125) * Math.abs(Math.sin(rebound / 53)) : 0,
      compression: Math.sin(Math.PI * Math.min(1, age / 75)),
      flash: age < 110 || (age > 355 && age < 465),
      done: age > 1150,
    };
  };
}
