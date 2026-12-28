/* All distances in scene units. One logical frame is 1/30 s. */
(function (scope) {
  'use strict';
  const level = {
    game: '鱼塘赶鹭阵', chapter: '苇风八汀', fish: 19, rate: 30, reserve: 3,
    cost: { bell: 4, fan: 2 }, bellRings: 2, perRing: 3, fanSteps: 1, narrowSteps: 2,
    wind: { from: 54, to: 90, bonus: 1 }, first: 90, interval: 12, transit: 25, rest: 21,
    pads: [
      { name: '西汀', key:'A', x:305, y:193 },
      { name: '中洲', key:'B', x:615, y:344 },
      { name: '东滩', key:'C', x:882, y:148 }
    ],
    // The path controls the flock centroid, not the tips of wings.
    route: [[-160,229],[50,266],[160,318],[296,337],[401,290],[496,199],
            [597,158],[696,164],[780,227],[870,297],[974,306],[1040,261],[1134,244]],
    waves: [
      { name:'风起', count:16, reeds:6, narrow:1 },
      { name:'过苇', count:15, reeds:6, narrow:2 },
      { name:'落羽', count:12, reeds:6, narrow:0 },
      { name:'回汀', count: 9, reeds:6, narrow:2 },
      { name:'逐浪', count:18, reeds:8, narrow:1 },
      { name:'分流', count:16, reeds:8, narrow:0 },
      { name:'压阵', count:19, reeds:8, narrow:2 },
      { name:'归巢', count:21, reeds:10,narrow:1 }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports=level;
  else scope.ReedLevel=level;
})(globalThis);
