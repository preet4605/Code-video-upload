# Requests from Builder B (S31-S58) to Builder A
1. Profile-view faces (worldYaw 70-110) render hair only for Lily and the boy. I use a 3/4 yawBias of -32 as a workaround in S42/S43.
2. Biscuit: please confirm R.dog is the final asset. S36-S39 use a local dogFront (shots/_helpers_b.mjs). I will swap if told it is stable.
3. Footprints from lib/footprints.mjs are small and faint at wide and tracking distances (S33, S34, S58). A size/contrast option would help.
4. A stronger, optional ice-reflection mode in the rig (currently done locally with mirrorActor).
5. A lying/prone pose and a chest-deep-in-water pose (S52 fakes it with sinkClip).
6. motion_check: meta.locomotion requires fn; S45 had it removed because no fn existed.

## Builder C (S59-S85) requests for Builder A
- Sun disc option on pondBack (sun/sunScreen) so the half-set sun shows above hills/trees in S74/S82.
- Alpha-edge fade for `visit`/dissolve so paper edges go translucent natively (S82 uses a local held-callback dissolve).
- Built-in rack-focus/blur helper for actors and sets (local withBlur/flushBlur in shots/_helpers_c.mjs).
- Better mitten/fist hand shapes; hug/contact IK helper; footprints basis robustness at close range (local stampPrint used).
- Visitor face/skin separation from the sunset sky: gate separation fails in most CUs (0.03-0.16 vs 0.18).
- Biscuit ECU eye: S66 uses a local drawn eye, not the biscuit asset.
7. lib/gait.mjs run cycle fails its own locomotion gate (hip 0.73/0.92, slide 0.7+). Local fix in shots/_helpers_b.mjs (kidRun/runLeg/gateFn: straight stance leg, higher cadence). Please fold into lib/gait.mjs.
8. Boy hat flaps cover the face once yaw (body+head) passes ~35 degrees (S37, S52, S57 limited to ~30). A flap-out option in assets/boy.mjs would help.
9. Local dogFront is not registered with motion_check; S36/S38 are typed 'insert'. Swapping to R.dog would let them be measured.
