# Requests from Builder B (S31-S58) to Builder A
1. Profile-view faces (worldYaw 70-110) render hair only for Lily and the boy. I use a 3/4 yawBias of -32 as a workaround in S42/S43.
2. Biscuit: please confirm R.dog is the final asset. S36-S39 use a local dogFront (shots/_helpers_b.mjs). I will swap if told it is stable.
3. Footprints from lib/footprints.mjs are small and faint at wide and tracking distances (S33, S34, S58). A size/contrast option would help.
4. A stronger, optional ice-reflection mode in the rig (currently done locally with mirrorActor).
5. A lying/prone pose and a chest-deep-in-water pose (S52 fakes it with sinkClip).
6. motion_check: meta.locomotion requires fn; S45 had it removed because no fn existed.
