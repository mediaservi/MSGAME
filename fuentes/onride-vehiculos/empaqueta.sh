#!/bin/bash
# empaqueta.sh <id>: copia el GLB y pasa el atlas a KTX2 dentro del repo
id=$1; D=/home/user/msgame/packs/onride/vehiculos/$id; mkdir -p $D
cp /home/user/veh/out/$id.glb $D/vehiculo.glb
cd /home/user/veh/tools && node ktx2.mjs /home/user/veh/out $id $D
ls -la $D
