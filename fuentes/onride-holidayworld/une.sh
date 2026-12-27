#!/bin/sh
cat fuentes/onride-holidayworld/escenas/*.js > borradores/onride-holidayworld-escenas.js && node --check borradores/onride-holidayworld-escenas.js && echo ESC-OK
