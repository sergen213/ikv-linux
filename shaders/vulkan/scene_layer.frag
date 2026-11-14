#version 460
#extension GL_GOOGLE_include_directive : require
#extension GL_EXT_ray_query : require
// NONCANONICAL wave 29: the hidden-layer key prepass (lighting.glsl IKV_LAYER_PREPASS; no attachment writes, no rays).
#define IKV_RT
#define IKV_RT_GUIDED
#define IKV_LAYERED
#define IKV_LAYER_PREPASS
#include "rt_lighting.glsl"
#include "lighting.glsl"
