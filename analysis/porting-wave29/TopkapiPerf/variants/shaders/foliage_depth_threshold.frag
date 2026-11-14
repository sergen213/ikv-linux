#version 450
layout(location=2) in vec2 texcoord;
layout(location=9) in float fadeWeight;
layout(set=0,binding=1) uniform sampler2D diffuseMap;
layout(set=0,binding=4) uniform sampler2D fadeMap;
layout(push_constant) uniform Draw { mat4 model; vec4 color; vec4 flags; vec4 extra; vec4 scroll; } draw;
void main(){
    if(draw.flags.x>.5||draw.flags.y>.5)return;
    float alpha=texture(diffuseMap,texcoord).a*draw.color.a;
    if(draw.flags.z>.5)alpha=mix(texture(fadeMap,texcoord).a*draw.color.a,alpha,fadeWeight);
    if(alpha<0.9)discard;
}
