# quick preview: bash go.sh <ids> <frames> <tile> <n shown>
cd "$(dirname "$0")"; B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; rm -rf work/pv; mkdir -p work/pv
for k in 0 1 2 3; do SPP=8 RT=0 "$B" -b -Y --factory-startup --python render.py -- "$PWD/work" "$PWD/work/pv" "$1" "${2:-2}" 300 $k/4 2>&1 | grep -E "DONE.*\{|rror|Trace|line [0-9]" | sed 's/np.float64//g' & done; wait
ls work/pv/*.png >/dev/null 2>&1 || { echo NOTHING RENDERED; exit 1; }
python sheet.py work/pv work/s.png "${5:-$1}" ${4:-2} ${3:-250}
