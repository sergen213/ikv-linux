#version 460
#extension GL_GOOGLE_include_directive : require
#extension GL_EXT_ray_query : require
// NONCANONICAL wave 29: guided RT for blended draws, discarding hidden blended layers (lighting.glsl IKV_LAYERED).
#define IKV_RT
#define IKV_RT_GUIDED
#define IKV_LAYERED
#include "rt_lighting.glsl"
#include "lighting.glsl"
