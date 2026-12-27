// The snake follows your scroll: it climbs out from behind the gold section, coils round the notebook
// and lays its head on top, while the paper sags under it. It is the .snake picture itself, bent along
// its own spine: the skull stays stiff, the neck and the body bend, and where it comes to rest it is
// exactly the picture.
if (document.documentElement.classList.contains('moves')) {
  // Tail to nose, in picture pixels: x, y, reach to the left, reach to the right. First as drawn in the
  // picture, then as used on the move, with rounder turns and an even thickness.
  const SPINE = [[700.4,579.9,0,0,694.4,562.3,0,0],[707.6,589.4,8,6.2,708.3,578.2,8,6.2],[714.9,598.9,13.5,3,719.7,593.7,13.5,3],[722,608.4,15.8,1.8,728.7,608.9,15.8,1.8],[728.8,618.3,16.2,2.2,735.6,623.6,16.2,2.2],[734.7,628.7,16.5,3.8,740.4,637.8,16.5,3.8],[739.5,639.6,16,5.2,743.4,651.3,16,5.2],[742.8,651.1,15.8,6.8,744.6,664.2,15.8,6.8],[744.7,662.9,16,8,744.2,676.3,16,8],[745.1,674.8,16.5,9,742.4,687.6,16.5,9],
    [744.2,686.7,17.5,9.8,739.2,698,17.5,9.8],[741.9,698.4,18.2,10.5,734.9,707.4,18.2,10.5],[738.3,709.8,19.8,11.2,729.6,715.8,19.8,11.2],[733.3,720.6,21.2,12,723.4,723,21.2,12],[726.8,730.6,23,12.8,716.4,729.2,23,12.8],[718.8,739.5,25,13.5,708.9,734.1,25,13.5],[709.5,746.8,27.2,14.5,700.9,737.9,27.2,14.5],[698.9,752.4,29.2,15.8,692.6,740.4,29.2,15.8],[687.5,755.8,31.2,17.2,684.1,741.6,31.2,17.2],[675.7,756.8,33,18.5,675.6,741.6,33,18.5],
    [663.9,755.4,34.2,20,667.1,740.3,34.2,20],[652.6,751.7,35.2,21.5,658.8,737.8,35.2,21.5],[642.2,745.9,35.2,23,650.8,734.2,35.2,23],[633,738.3,35.2,24,643.2,729.3,35.2,24],[625.1,729.4,35.2,25.5,636,723.4,35.2,25.5],[618.5,719.5,35.2,26.8,629.3,716.5,35.2,26.8],[613.1,708.8,35.2,28.2,623.2,708.6,35.2,28.2],[609,697.6,35.2,29.2,617.7,699.8,35.2,29.2],[605.8,686.1,35.2,30.2,612.9,690.3,35.2,30.2],[603.5,674.3,35.8,31.2,608.7,680,35.8,31.2],
    [602,662.5,36,32,605.3,669.2,36,32],[601.1,650.6,36.5,32.8,602.6,657.8,36.5,32.8],[600.7,638.6,37,33.8,600.5,646.1,37,33.8],[600.7,626.7,37.2,34.8,599.2,634,37.2,34.8],[601.2,614.8,37.8,35.5,598.4,621.6,37.8,35.5],[602.1,602.8,38,36,598.3,609.1,38,36],[603.3,590.9,38.5,36.8,598.8,596.5,38.5,36.8],[604.8,579.1,39.2,37.5,599.8,583.8,39.2,37.5],[606.6,567.3,39.8,38.2,601.3,571.1,39.8,38.2],[608.7,555.5,40.2,38.8,603.2,558.5,40.2,38.8],
    [610.9,543.8,41,39.5,605.5,546,41,39.5],[613.3,532.1,41.5,40.5,608.1,533.6,41.5,40.5],[615.9,520.4,42,41,611,521.3,41.9,41],[618.5,508.7,42.2,42,614.2,509.1,42.2,42],[621.3,497.1,42.8,42.5,617.6,497.1,42.7,42.5],[624.2,485.5,43.2,43.2,621.1,485.2,43.2,43.2],[627.1,473.9,43.8,44,624.7,473.5,43.8,44],[630.1,462.3,44.2,44.5,628.4,461.8,44.3,44.5],[633.1,450.8,45,45,632,450.2,45,45],[636,439.2,45.5,45.8,635.7,438.7,45.6,45.7],
    [639,427.6,46.2,46.2,639.3,427.1,46.2,46.2],[641.8,416,46.8,47,642.8,415.6,46.8,46.9],[644.5,404.3,47.2,47.5,646.2,404.1,47.4,47.4],[647,392.7,47.8,48.2,649.4,392.4,48,48.1],[649.4,381,48.2,49,652.5,380.7,48.6,48.7],[651.7,369.2,49,49.5,655.2,368.9,49.2,49.3],[653.7,357.4,49.2,50.2,657.8,357,49.8,49.9],[655.6,345.6,50,50.8,660,345,50.5,50.5],[657.2,333.8,50.5,51.5,661.9,332.8,51.1,51.1],[658.6,321.9,51,52.2,663.4,320.5,51.8,51.8],
    [659.7,310,51.5,52.8,664.5,308.1,52.4,52.4],[660.6,298.1,52,53.2,665.2,295.5,53.1,53.1],[661.1,286.2,52.8,54.2,665.4,283,53.8,53.8],[661.2,274.2,53.5,55.2,665.1,270.3,54.5,54.5],[660.9,262.3,54,56,664.2,257.7,55.2,55.2],[660.3,250.3,54.8,57,662.8,245.2,55.9,55.9],[659.2,238.4,55.2,57.8,660.8,232.8,56.6,56.6],[657.7,226.6,55.8,58.8,658.2,220.6,57.3,57.3],[655.8,214.8,56.5,59.5,655,208.6,57.9,57.9],[653.4,203.1,57.5,60.5,651.1,197.1,58.6,58.6],
    [650.4,191.5,58.2,61.8,646.6,185.9,59.2,59.2],[646.7,180.1,59,63.2,641.5,175.3,59.7,59.7],[642.4,169,60,64.8,635.8,165.3,60.2,60.2],[637.2,158.2,61.2,66.5,629.4,156,60.6,60.6],[631.2,147.9,62.8,68.5,622.6,147.4,60.9,60.9],[624.2,138.2,64.2,71,615.1,139.7,61.2,61.2],[616.3,129.3,65.8,73.2,607.3,133,61.4,61.4],[607.4,121.3,67.5,75.8,598.9,127.3,61.6,61.6],[597.6,114.5,68.8,78,590.3,122.6,61.7,61.7],[586.9,109.1,69.8,79.8,581.3,119,61.8,61.8],
    [575.6,105.4,70,80.8,572.1,116.6,61.9,61.9],[563.7,103.6,70,81.2,562.7,115.3,61.9,61.9],[551.8,103.8,70,81,553.3,115.2,62,62],[540,105.9,70,80,543.8,116.3,62,62],[528.7,109.6,69.8,78.8,534.4,118.5,62,62],[518,114.9,69.2,77.5,525.2,121.9,62,62],[508,121.5,68.5,76,516.2,126.4,62,62],[498.9,129.2,67.5,74.8,507.5,132,62,62],[490.6,137.8,66.8,73.2,499.2,138.5,62,62],[483.2,147.2,66,71.5,491.3,146,62,62],
    [476.6,157.2,65.5,70.5,483.8,154.3,62,62],[470.8,167.6,65,69.2,476.9,163.4,62,62],[465.7,178.4,64.5,68.5,470.4,173.2,62,62],[461.2,189.5,64.5,67.8,464.6,183.6,62,62],[457.3,200.8,64,67.2,459.3,194.5,62,62],[453.9,212.2,63.8,66.5,454.5,205.9,62,62],[451,223.8,63.8,66,450.4,217.6,62,62],[448.5,235.5,63.5,65.5,446.9,229.7,62,62],[446.4,247.3,63.2,65.2,443.9,241.9,62,62],[444.6,259.1,63.2,65,441.4,254.4,62,62],
    [443.3,271,63,64.5,439.5,266.9,62,62],[442.2,282.9,62.8,64.2,438.1,279.5,62,62],[441.5,294.8,62.5,64,437.2,292,62,62],[441,306.7,62,63.5,436.6,304.6,62,62],[440.8,318.7,61.8,63.2,436.5,317.1,62,62],[440.8,330.6,61.8,63,436.7,329.6,62,62],[440.9,342.6,61.8,62.8,437.3,342,62,62],[441.2,354.5,61.8,62.5,438.1,354.3,62,62],[441.7,366.5,61.8,62.2,439.1,366.5,62,62],[442.2,378.4,62,62,440.3,378.7,62,62],
    [442.9,390.3,62,62,441.7,390.8,62,62],[443.6,402.3,62,62,443.1,402.8,62,62],[444.4,414.2,62.2,62,444.6,414.8,62,62],[445.2,426.1,62.2,62.2,446.1,426.8,62,62],[446,438.1,62.5,62.2,447.6,438.8,62,62],[446.8,450,62.8,62.5,449,450.8,62,62],[447.5,461.9,63,62.8,450.2,462.9,62,62],[448.1,473.8,63.5,62.8,451.3,474.9,62,62],[448.6,485.8,63.8,63,452.2,487.1,62,62],[448.9,497.7,64.2,63.2,452.8,499.2,62,62],
    [449,509.7,64.5,63.5,453.1,511.5,62,62],[448.9,521.6,65,63.8,453,523.7,62,62],[448.5,533.6,65.5,64.2,452.5,536,62,62],[447.9,545.5,66,64.5,451.6,548.3,62,62],[446.9,557.4,66.8,65,450.2,560.6,62,62],[445.6,569.3,67.2,65.2,448.3,572.8,62,62],[443.9,581.1,67.8,65.5,445.9,584.8,62,62],[441.7,592.9,68.5,66,442.8,596.8,62,62],[439,604.5,69.5,66.5,439.2,608.5,62,62],[435.9,616,70,66.8,435,619.9,62,62],
    [432.1,627.4,71,67,430.1,631,62,62],[427.7,638.5,71.8,67.5,424.5,641.7,62,62],[422.7,649.3,72.8,67.8,418.4,651.9,62,62],[416.8,659.7,73.5,68.2,411.6,661.6,62,62],[410.2,669.7,74.5,68.5,404.2,670.7,62,62],[402.7,679,75.2,68.8,396.3,679,62,62],[394.5,687.6,75.8,68.8,387.8,686.6,62,62],[385.4,695.4,76,69,378.9,693.4,62,62],[375.7,702.3,76,69,369.5,699.3,62,62],[365.2,708.1,76.2,69,359.7,704.2,62,62],
    [354.3,712.8,76.2,69,349.6,708.1,62,62],[342.9,716.3,76.5,69.2,339.3,711.1,62,62],[331.1,718.5,76.8,69,328.8,712.9,62,62],[319.2,719.5,76.8,69.2,318.3,713.7,62,62],[307.3,719.2,76.8,69.2,307.8,713.4,62,62],[295.5,717.7,77,69.8,297.3,712,62,62],[283.9,714.9,77.2,70,287.1,709.5,62,62],[272.6,710.8,78,70.5,277.1,706,62,62],[261.9,705.6,78.8,71,267.4,701.4,62,62],[251.8,699.2,79.2,71.5,258.1,695.9,62,62],
    [242.5,691.7,79.5,71.8,249.3,689.5,62,62],[234.1,683.3,79.2,72,241,682.1,62,62],[226.5,674.1,79,72,233.4,674,62,62],[219.9,664.1,78.5,72,226.3,665.1,62,62],[214.2,653.6,77.8,71.8,219.9,655.5,62,62],[209.5,642.7,77.2,71.5,214.2,645.4,62,62],[205.6,631.4,76.5,71.2,209.2,634.7,62,62],[202.5,619.8,75.5,71,204.9,623.5,62,62],[200.1,608.1,74.8,70.8,201.3,612.1,62,62],[198.4,596.3,74,70.2,198.5,600.3,62,62],
    [197.3,584.4,73.2,69.8,196.3,588.2,62,62],[196.7,572.5,72.2,69.5,194.9,576.1,62,62],[196.7,560.5,71.5,68.8,194.1,563.8,62,62],[197.1,548.6,70.8,68.2,193.9,551.5,62,62],[198,536.7,69.8,67.8,194.4,539.1,61.9,61.9],[199.4,524.8,69,67,195.3,526.8,61.9,61.9],[201.1,513,68.2,66.2,196.9,514.6,61.8,61.8],[203.1,501.2,67.5,65.8,198.9,502.5,61.7,61.7],[205.5,489.5,66.5,65,201.3,490.5,61.6,61.6],[208.1,477.8,65.8,64.2,204.2,478.6,61.5,61.5],
    [211,466.2,64.8,63.8,207.4,466.9,61.3,61.3],[214.2,454.7,64.2,63,210.9,455.2,61.1,61.1],[217.5,443.2,63.2,62.5,214.8,443.7,60.8,60.8],[221.1,431.8,62.5,61.5,218.8,432.3,60.5,60.5],[224.8,420.5,61.8,60.8,223.1,421,60.2,60.2],[228.6,409.1,60.8,60.2,227.6,409.7,59.8,59.8],[232.6,397.9,60,59.5,232.1,398.5,59.3,59.3],[236.7,386.6,59.2,58.8,236.8,387.3,58.9,58.9],[240.8,375.4,58.5,58.2,241.5,376.1,58.4,58.4],[245,364.2,57.8,57.8,246.3,364.9,57.9,57.9],
    [249.1,353,57,57.2,251,353.6,57.4,57.4],[253.2,341.8,56.2,56.8,255.7,342.2,56.9,56.9],[257.3,330.6,55.8,56.2,260.2,330.7,56.4,56.4],[261.3,319.3,55,56,264.6,319.1,55.9,55.9],[265.2,308,54.5,55.5,268.9,307.4,55.5,55.5],[269,296.7,54.2,55.2,272.9,295.5,55.1,55.1],[272.6,285.3,53.8,55,276.6,283.5,54.7,54.7],[276,273.8,53.2,54.5,280,271.4,54.3,54.3],[279.1,262.3,53,54.5,283.1,259.2,54,54],[282,250.7,52.5,54.2,285.8,246.9,53.7,53.7],
    [284.6,239,52,54,288,234.5,53.4,53.4],[286.9,227.3,51.5,53.8,289.7,222.1,53.1,53.1],[288.9,215.5,51.2,53.5,290.9,209.8,52.9,52.9],[290.4,203.6,50.8,53.5,291.5,197.6,52.7,52.7],[291.5,191.7,50.5,53.8,291.5,185.5,52.6,52.6],[292,179.8,50.2,53.8,290.8,173.6,52.4,52.4],[291.9,167.8,50,54,289.5,162.1,52.3,52.3],[291.1,155.9,50,54.5,287.5,150.9,52.2,52.2],[289.6,144.1,50,54.8,284.7,140.1,52.1,52.1],[287.2,132.4,50.2,55.5,281.2,129.9,52,52],
    [283.9,120.9,50.2,56,277,120.2,51.8,51.8],[279.5,109.8,50,57.2,272.1,111.3,51.7,51.7],[274,99.2,50,58,266.4,103,51.6,51.6],[267.2,89.3,50,59.2,260.1,95.6,51.4,51.4],[259.2,80.5,50,60.5,253,89.1,51.2,51.6],[249.9,73,49.8,61.2,245.4,83.4,50.9,52.4],[239.6,67.1,49.5,61.5,237.1,78.8,50.6,53.7],[228.3,63,49,60.8,228.3,75.1,50,54.9],[216.6,60.9,48.2,58.8,218.9,72.4,49.2,55.3],[204.6,60.7,47.2,56.5,209.1,70.8,48.1,54.9],
    [192.8,62.2,46.5,54.5,198.9,70.1,47,54],[181.2,65.2,45.8,53,188.3,70.5,45.9,52.9],[170,69.3,45,51.2,177.4,71.9,45,51.2],[159.2,74.5,45.2,50.2,166.3,74.2,45.2,50.2],[148.8,80.3,46,49.5,155.1,77.5,46,49.5],[138.6,86.6,49.5,51,143.7,81.6,49.5,51],[128.7,93.2,53,54,132.3,86.6,53,54],[118.8,100,55.2,56,121,92.3,55.2,56],[109,106.9,56.2,55.8,109.7,98.7,56.2,55.8],[99.3,113.8,56,56.2,98.6,105.7,56,56.2],
    [89.6,120.8,55,58,87.6,113.2,55,58],[80,127.9,54,58.5,77,121.2,54,58.5],[70.5,135.2,52.2,56.5,66.6,129.7,52.2,56.5],[61.1,142.5,50.2,52,56.7,138.4,50.2,52],[51.6,149.8,47.5,46.2,47.2,147.3,47.5,46.2],[42.1,157,44.2,33,38.2,156.4,44.2,33],[32.4,164,40.2,29.8,29.7,165.6,40.2,29.8],[22.6,170.8,32.5,26,21.9,174.8,32.5,26],[12.7,177.6,14.8,18,14.7,183.9,14.8,18],[2.9,184.4,0,0,8.2,192.8,0,0]];
  const HOLD = 31, TOP = 81, LOW = 143, NECK = 190, HEAD = 212, LAST = SPINE.length - 1;
  const SETTLE = 30;                               // over the last steps it takes the picture's own shape
  const AHEAD = 5;                                 // how far along the road the head looks
  const ACROSS = 8, RIM = 3.5;                     // the net: squares across, and a little past the outline
  const SIDE = 110, ABOVE = 70, BELOW = 300;        // room round the picture
  const coil = $('.coil'), art = $('.snake', coil), paper = $('.field', coil), section = coil.parentElement;
  const wide = matchMedia('(min-width:87.5em)');
  const [under, over] = ['crawl', 'crawl'].map(name => Object.assign(document.createElement('canvas'), { className: name }));
  const lick = Object.assign(document.createElement('i'), { className: 'lick' });
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const soft = t => t * t * (3 - 2 * t), ramp = (v, a, b) => soft(clamp((v - a) / (b - a)));
  const list = size => new Float32Array(size), circle = 2 * Math.PI;

  // the picture's own directions: along each step, and at each point
  const leg = list(LAST), bend = list(LAST), aim = list(LAST + 1);
  for (let i = 0; i < LAST; i++) {
    const dx = SPINE[i + 1][0] - SPINE[i][0], dy = SPINE[i + 1][1] - SPINE[i][1], a = Math.atan2(dy, dx);
    leg[i] = Math.hypot(dx, dy);
    bend[i] = i ? a - Math.round((a - bend[i - 1]) / circle) * circle : a;
  }
  const between = (row, q) => { const j = Math.floor(clamp(q, 0, row.length - 1.001)); return mix(row[j], row[j + 1], clamp(q - j)); };
  aim.forEach((_, i) => aim[i] = between(bend, i - .5));
  const step = leg.reduce((a, b) => a + b) / LAST;
  const FAR = LAST - HOLD + 440 / step;            // how far back it waits, out of sight

  let light, heavy, back = FAR, tilt, spin = 0, nose, last = 0, drawnAt, running = false, ready = false, stopped = false;

  // where every point of the body is when the snake still has `gap` steps to go
  const roadX = list(LAST + 1), roadY = list(LAST + 1), roadA = list(LAST), X = list(LAST + 1), Y = list(LAST + 1), A = list(LAST + 1);
  function pose(gap, rest) {
    SPINE.forEach((s, j) => { roadX[j] = mix(s[4], s[0], rest); roadY[j] = mix(s[5], s[1], rest); });
    for (let j = 0; j < LAST; j++) {
      const a = Math.atan2(roadY[j + 1] - roadY[j], roadX[j + 1] - roadX[j]);
      roadA[j] = a - Math.round((a - bend[j]) / circle) * circle;
    }
    let hang = roadA[HOLD];
    for (let i = LAST; i >= 0; i--) {
      const q = i - gap;
      if (q >= HOLD) {
        X[i] = between(roadX, q); Y[i] = between(roadY, q); A[i] = between(roadA, q - .5);
      } else {
        // not on the coil yet: it hangs down from there, and at the very end the tail curls up, tip first
        if (i < HOLD) hang += (bend[i] - bend[i + 1]) * ramp(1 - gap / 46, i / HOLD * .5, .5 + i / HOLD * .5);
        const joined = i < LAST && q + 1 < HOLD, far = joined ? leg[i] : (HOLD - q) * step;
        const sway = .22 * Math.sin(i * .15 + gap * .09) * clamp((gap - 14) / 40) * clamp((HOLD - q) / 20);
        const a = A[i] = hang + sway;
        X[i] = (joined ? X[i + 1] : roadX[HOLD]) - Math.cos(a) * far;
        Y[i] = (joined ? Y[i + 1] : roadY[HOLD]) - Math.sin(a) * far;
      }
    }
    // the skull never bends: it looks a little ahead along the road, and the neck curves to meet it
    let look = 0;
    for (let k = 0; k <= AHEAD; k++) look += (A[HEAD + k] - aim[HEAD + k] + aim[HEAD]) / (AHEAD + 1);
    const lean = Math.tan(clamp(look - A[HEAD], -1, 1)) * (HEAD - NECK) * step * 1.207;
    for (let i = NECK + 1; i < HEAD; i++) {
      // two even bends, first a little out and then in, the gentlest way to meet the head at that angle
      const t = (i - NECK) / (HEAD - NECK), off = lean * (t < .293 ? -t * t : (t - .586) ** 2 - .1716);
      X[i] -= Math.sin(A[i]) * off; Y[i] += Math.cos(A[i]) * off;
    }
    const roll = look - aim[HEAD], c = Math.cos(roll), s = Math.sin(roll), [ox, oy] = SPINE[HEAD];
    for (let i = LAST; i >= HEAD; i--) {
      const x = SPINE[i][0] - ox, y = SPINE[i][1] - oy;
      X[i] = X[HEAD] + x * c - y * s; Y[i] = Y[HEAD] + x * s + y * c;
    }
  }

  // the body is a net of points: three numbers each, x, y and how much of it shows on top of the paper
  const ROW = ACROSS + 1, body = list((LAST + 1) * ROW * 3), shade = list((LAST + 1) * 4 * 3), from = list((LAST + 1) * ROW * 2), shown = list(LAST + 1);
  function side(i, x, y) {
    const a = Math.max(0, i - 1), b = Math.min(LAST, i + 1), dx = x[b] - x[a], dy = y[b] - y[a], d = Math.hypot(dx, dy) || 1;
    return [-dy / d, dx / d];
  }
  const picX = SPINE.map(s => s[0]), picY = SPINE.map(s => s[1]);
  SPINE.forEach(([x, y, l, r], i) => {
    const [nx, ny] = side(i, picX, picY);
    for (let k = 0; k < ROW; k++) {
      const u = k / ACROSS * 2 - 1, off = u * ((u < 0 ? l : r) + RIM);
      from.set([x + nx * off, y + ny * off], (i * ROW + k) * 2);
    }
  });
  function weave(gap, drop, blur) {
    const rest = 1 - ramp(gap, 0, SETTLE);
    pose(gap, rest);
    for (let i = 0; i <= LAST; i++) {
      const [nx, ny] = side(i, X, Y), [, , l, r, , , ml, mr] = SPINE[i], left = mix(ml, l, rest), right = mix(mr, r, rest);
      // on top of the paper after the bottom turn and, on wide screens, before the top one; the head changes over in one go
      const q = Math.min(i, HEAD + 6) - gap;
      shown[i] = q > (TOP + LOW) / 2 ? ramp(q, LOW - 5, LOW + 5) : wide.matches ? 1 - ramp(q, TOP - 5, TOP + 5) : 0;
      for (let k = 0; k < ROW; k++) {
        const u = k / ACROSS * 2 - 1, off = u * (u < 0 ? left + RIM : right + RIM), at = (i * ROW + k) * 3;
        body[at] = X[i] + nx * off; body[at + 1] = Y[i] + ny * off; body[at + 2] = shown[i];
      }
      const tip = clamp(Math.min(i, LAST - i) / 5);
      [-left - blur, Math.min(0, blur - left), Math.max(0, right - blur), right + blur].forEach((off, k) => {
        const at = (i * 4 + k) * 3;
        shade[at] = X[i] + nx * off; shade[at + 1] = Y[i] + ny * off + drop; shade[at + 2] = k % 3 ? shown[i] * tip : 0;
      });
    }
  }
  const squares = across => new Uint16Array(Array.from({ length: LAST * across }, (_, n) => {
    const a = n + Math.floor(n / across), b = a + across + 1;
    return [a, a + 1, b, a + 1, b + 1, b];
  }).flat());

  // no graphics chip, or it gave up: the still picture takes over
  const still = () => { for (const el of [under, lick, over]) el.remove(); coil.classList.remove('live', 'rest'); stopped = true; };

  function painter(canvas) {
    const gl = canvas.getContext('webgl', { antialias: false }), program = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec3 to;attribute vec2 from;uniform vec2 room,size,pad;varying vec2 at;varying float show;void main(){at=from/size;show=to.z;gl_Position=vec4(((to.xy+pad)/room*2.-1.)*vec2(1,-1),0,1);}'],
      [gl.FRAGMENT_SHADER, '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nuniform sampler2D skin;uniform float full,dark;varying vec2 at;varying float show;void main(){gl_FragColor=dark>0.?vec4(0,0,0,dark*show*show*(3.-2.*show)):texture2D(skin,at)*max(show,full);}']].forEach(([kind, code]) => {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader);
    });
    gl.linkProgram(program); gl.useProgram(program);
    const to = gl.getAttribLocation(program, 'to'), src = gl.getAttribLocation(program, 'from'), set = name => gl.getUniformLocation(program, name);
    const load = (kind, data) => { const box = gl.createBuffer(); gl.bindBuffer(kind, box); gl.bufferData(kind, data, gl.STATIC_DRAW); return box; };
    const net = load(gl.ELEMENT_ARRAY_BUFFER, squares(ACROSS)), strip = load(gl.ELEMENT_ARRAY_BUFFER, squares(3)), moving = gl.createBuffer();
    load(gl.ARRAY_BUFFER, from);
    gl.enableVertexAttribArray(src); gl.vertexAttribPointer(src, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, moving);
    gl.enableVertexAttribArray(to); gl.vertexAttribPointer(to, 3, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(set('size'), art.naturalWidth, art.naturalHeight);
    gl.uniform2f(set('room'), art.naturalWidth + SIDE * 2, art.naturalHeight + ABOVE + BELOW);
    gl.uniform2f(set('pad'), SIDE, ABOVE);
    canvas.addEventListener('webglcontextlost', still);
    const dark = set('dark'), full = set('full');
    // draws every stretch of the body for which test(i) is true
    function stretch(points, index, across, test) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
      for (let i = 0; i < LAST; i++) if (test(i)) {
        const start = i;
        while (i < LAST && test(i)) i++;
        gl.drawElements(gl.TRIANGLES, (i - start) * across * 6, gl.UNSIGNED_SHORT, start * across * 12);
      }
    }
    return {
      skin(picture) { gl.viewport(0, 0, canvas.width, canvas.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture); },
      clear() { gl.clear(gl.COLOR_BUFFER_BIT); },
      // its shadow only falls on the paper
      shadow([x, y, w, h], test) {
        gl.enable(gl.SCISSOR_TEST); gl.scissor(x, canvas.height - y - h, w, h);
        gl.uniform1f(dark, .4); stretch(shade, strip, 3, test);
        gl.disable(gl.SCISSOR_TEST);
      },
      snake(whole, test) { gl.uniform1f(dark, 0); gl.uniform1f(full, whole); stretch(body, net, ACROSS, test); }
    };
  }
  let behind, front, drop, blur, sheet;

  function draw() {
    weave(back, drop, blur);
    behind.clear(); behind.snake(1, i => shown[i] < 1 || shown[i + 1] < 1);
    const top = i => shown[i] > 0 || shown[i + 1] > 0;
    front.clear(); front.shadow(sheet, top); front.snake(0, top);
  }

  // 1 while the notebook is still coming up from the bottom of the window, 0 once it is well in view
  function wanted() {
    const view = innerHeight, y = section.getBoundingClientRect().top + coil.offsetTop - section.offsetTop + coil.offsetHeight / 2;
    const left = document.documentElement.scrollHeight - view - scrollY;
    const end = Math.max(view * .42, y - left + 24), start = Math.max(view * .84, end + Math.min(420, view * .5));
    const t = clamp((y - end) / (start - end)), seen = LAST - LOW + 4;
    // small screens: the climb behind the paper is hidden, so most of the scroll goes to the part you can see
    return wide.matches ? t * FAR : t < .7 ? t / .7 * seen : seen + (t - .7) / .3 * (FAR - seen);
  }

  function frame(time) {
    if (stopped) return;
    const dt = Math.min(.034, (time - last) / 1000 || .016), goal = wanted();
    last = time;
    const go = clamp((goal - back) * 5, -FAR / 1.7, FAR / 1.7) * dt, before = LAST - back;
    back = Math.abs(goal - back) < .02 ? goal : back + go;
    nose = LAST - back;
    // every time it hooks round an edge the paper gives a little
    for (const edge of [wide.matches ? TOP : HOLD + 12, LOW, LAST - 4]) if ((before < edge) !== (nose < edge)) spin += (nose > before ? 1 : -1) * heavy * 3.2;
    const load = ramp(nose, HOLD + 8, LAST), goalTilt = light + (heavy - light) * load;
    spin += ((goalTilt - tilt) * 95 - spin * 7.5) * dt;
    tilt += spin * dt;
    coil.style.setProperty('--tilt', tilt.toFixed(3) + 'deg');
    coil.style.setProperty('--dip', (load * .4).toFixed(3) + 'rem');
    if (before !== nose || !ready) draw();
    ready = true;
    running = back !== goal || Math.abs(goalTilt - tilt) > .004 || Math.abs(spin) > .02;
    coil.classList.toggle('rest', !running && !back);  // lying still, it flicks its tongue now and then
    if (running) requestAnimationFrame(frame);
  }
  const wake = () => {
    if (drawnAt !== devicePixelRatio) return fit();  // zoomed, or moved to a sharper screen: draw it afresh
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  };

  function fit() {
    const h = art.offsetHeight, dots = Math.min(devicePixelRatio || 1, 2), k = h / art.naturalHeight;
    if (!h || stopped) return;
    drawnAt = devicePixelRatio;
    const css = getComputedStyle(coil), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    light = parseFloat(css.getPropertyValue('--light')); heavy = parseFloat(css.getPropertyValue('--heavy'));
    drop = .28 * rem / k; blur = .36 * rem / k;
    const skin = document.createElement('canvas');
    const fine = Math.min(1, k * dots * 1.5);        // a little larger than needed, so it stays sharp when it bends
    skin.width = Math.round(art.naturalWidth * fine); skin.height = Math.round(art.naturalHeight * fine);
    const c = skin.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(art, 0, 0, skin.width, skin.height);
    const x = art.offsetLeft - SIDE * k, y = art.offsetTop - ABOVE * k;
    for (const el of [under, over]) {
      const across = (art.naturalWidth + SIDE * 2) * k, high = (art.naturalHeight + ABOVE + BELOW) * k;
      el.width = Math.round(across * dots); el.height = Math.round(high * dots);
      el.style.cssText = `left:${x}px;top:${y}px;width:${across}px;height:${high}px`;
    }
    lick.style.cssText = `left:${art.offsetLeft - 47 * k}px;top:${art.offsetTop + 176 * k}px;width:${71 * k}px;height:${104 * k}px`;
    sheet = [paper.offsetLeft - x, paper.offsetTop - y, paper.offsetWidth, paper.offsetHeight].map(v => Math.round(v * dots));
    behind ||= painter(under); front ||= painter(over);
    behind.skin(skin); front.skin(skin);
    if (tilt === undefined) { back = wanted(); tilt = light + (heavy - light) * ramp(LAST - back, HOLD + 8, LAST); }
    ready = false;
    wake();
  }

  // the picture is only fetched once the notebook is a few screens away
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    art.loading = 'eager';
    art.decode().then(() => {
      art.after(under); coil.append(lick, over);
      fit();
      coil.classList.add('live');
      new ResizeObserver(fit).observe(coil);
      new IntersectionObserver(([e]) => {
        (e.isIntersecting ? addEventListener : removeEventListener)('scroll', wake, { passive: true });
        if (e.isIntersecting) wake();                // after a sudden jump there may be no more scrolling to wake it
      }, { rootMargin: '60% 0px' }).observe(section);
    }).catch(still);
  }, { rootMargin: '300% 0px' });
  near.observe(section);
}
