// Written by figure/atlas.py. Close views of the body map. side: 0 front, 1 back, box: left, top, width, height in pixels of the overview, size of the picture,
// at: for each labelled region the side of its label (0 left, 1 right) and the point the line leads to. A pixel of body-<view>-id.webp is 5 times the place in REGS.
// DEEP: regions under other muscles, the view that shows them and where: left, top, right, bottom.
export const REGS = ["none", "pec-clav", "pec-stern", "pec-cost", "delt-ant", "delt-mid", "delt-post", "lat-iliac", "lat-lumb", "lat-thor", "teres", "trap-up", "trap-mid", "trap-low", "rhomb", "rot-ext", "rot-int", "serratus", "bic-long", "bic-short", "brachialis", "brachiorad", "tri-long", "tri-lat", "tri-med", "wrist-flex", "wrist-ext", "rec-fem", "vasti", "ham-bi", "ham-short", "glute-max", "glute-med", "add-mag", "add-other", "hip-flex", "gastro", "soleus", "tib-ant", "abs", "obliq", "erector", "neck-flex", "neck-ext"];
export const VIEWS = {
  "chest": {"side":0,"box":[48,128,640,470],"size":[1100,808],"at":{"neck-flex":[0,500,230],"delt-mid":[0,192,386],"rot-int":[0,344,332],"serratus":[0,330,484],"delt-ant":[1,834,328],"pec-clav":[1,688,304],"pec-stern":[1,646,436],"pec-cost":[1,650,560]}},
  "core": {"side":0,"box":[118,396,500,370],"size":[1100,814],"at":{"serratus":[0,258,84],"obliq":[0,392,604],"abs":[1,634,244]}},
  "arm-front": {"side":0,"box":[-70,268,480,520],"size":[1100,1192],"at":{"bic-long":[0,498,438],"brachialis":[0,430,610],"brachiorad":[0,396,702],"bic-short":[1,566,432],"wrist-flex":[1,416,934]}},
  "thigh-front": {"side":0,"box":[58,640,620,620],"size":[1100,1100],"at":{"hip-flex":[0,420,132],"add-other":[0,436,470],"rec-fem":[1,794,514],"vasti":[1,752,844]}},
  "shin": {"side":0,"box":[48,1130,640,430],"size":[1100,739],"at":{"tib-ant":[0,260,342],"gastro":[0,380,300],"soleus":[1,762,402]}},
  "back": {"side":1,"box":[48,120,640,600],"size":[1100,1031],"at":{"trap-up":[0,504,190],"delt-post":[0,256,368],"trap-mid":[0,438,326],"trap-low":[0,476,450],"lat-thor":[0,406,530],"lat-lumb":[0,452,710],"lat-iliac":[0,434,918],"neck-ext":[1,584,184],"rhomb":[1,614,398],"rot-ext":[1,692,402],"teres":[1,768,490],"erector":[1,606,916]}},
  "arm-back": {"side":1,"box":[-70,268,480,520],"size":[1100,1192],"at":{"tri-lat":[0,472,472],"wrist-ext":[0,390,878],"tri-long":[1,562,434],"tri-med":[1,522,638]}},
  "glutes": {"side":1,"box":[58,640,620,620],"size":[1100,1100],"at":{"glute-max":[0,442,338],"ham-bi":[0,422,614],"glute-med":[1,692,168],"add-mag":[1,656,480],"ham-short":[1,798,828]}},
  "calf": {"side":1,"box":[48,1130,640,430],"size":[1100,739],"at":{"gastro":[0,312,300],"soleus":[1,802,358]}}
};
export const DEEP = {"rot-int":["chest",278,308,364,378],"hip-flex":["thigh-front",358,4,512,348],"rhomb":["back",561,252,672,507],"ham-short":["glutes",760,585,846,948]};
