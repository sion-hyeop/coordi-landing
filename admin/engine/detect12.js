// The chart recognition of the Coordi apps, compiled from Dart. Made by mobile/tool/recognition/build.sh in core-d: do not edit.
(function dartProgram(){function copyProperties(a,b){var s=Object.keys(a)
for(var r=0;r<s.length;r++){var q=s[r]
b[q]=a[q]}}function mixinPropertiesHard(a,b){var s=Object.keys(a)
for(var r=0;r<s.length;r++){var q=s[r]
if(!b.hasOwnProperty(q)){b[q]=a[q]}}}function mixinPropertiesEasy(a,b){Object.assign(b,a)}var z=function(){var s=function(){}
s.prototype={p:{}}
var r=new s()
if(!(Object.getPrototypeOf(r)&&Object.getPrototypeOf(r).p===s.prototype.p))return false
try{if(typeof navigator!="undefined"&&typeof navigator.userAgent=="string"&&navigator.userAgent.indexOf("Chrome/")>=0)return true
if(typeof version=="function"&&version.length==0){var q=version()
if(/^\d+\.\d+\.\d+\.\d+$/.test(q))return true}}catch(p){}return false}()
function inherit(a,b){a.prototype.constructor=a
a.prototype["$i"+a.name]=a
if(b!=null){if(z){Object.setPrototypeOf(a.prototype,b.prototype)
return}var s=Object.create(b.prototype)
copyProperties(a.prototype,s)
a.prototype=s}}function inheritMany(a,b){for(var s=0;s<b.length;s++){inherit(b[s],a)}}function mixinEasy(a,b){mixinPropertiesEasy(b.prototype,a.prototype)
a.prototype.constructor=a}function mixinHard(a,b){mixinPropertiesHard(b.prototype,a.prototype)
a.prototype.constructor=a}function lazy(a,b,c,d){var s=a
a[b]=s
a[c]=function(){if(a[b]===s){a[b]=d()}a[c]=function(){return this[b]}
return a[b]}}function lazyFinal(a,b,c,d){var s=a
a[b]=s
a[c]=function(){if(a[b]===s){var r=d()
if(a[b]!==s){A.ma(b)}a[b]=r}var q=a[b]
a[c]=function(){return q}
return q}}function makeConstList(a,b){if(b!=null)A.f(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var s=0;s<a.length;++s){convertToFastObject(a[s])}}var y=0
function instanceTearOffGetter(a,b){var s=null
return a?function(c){if(s===null)s=A.hG(b)
return new s(c,this)}:function(){if(s===null)s=A.hG(b)
return new s(this,null)}}function staticTearOffGetter(a){var s=null
return function(){if(s===null)s=A.hG(a).prototype
return s}}var x=0
function tearOffParameters(a,b,c,d,e,f,g,h,i,j){if(typeof h=="number"){h+=x}return{co:a,iS:b,iI:c,rC:d,dV:e,cs:f,fs:g,fT:h,aI:i||0,nDA:j}}function installStaticTearOff(a,b,c,d,e,f,g,h){var s=tearOffParameters(a,true,false,c,d,e,f,g,h,false)
var r=staticTearOffGetter(s)
a[b]=r}function installInstanceTearOff(a,b,c,d,e,f,g,h,i,j){c=!!c
var s=tearOffParameters(a,false,c,d,e,f,g,h,i,!!j)
var r=instanceTearOffGetter(c,s)
a[b]=r}function setOrUpdateInterceptorsByTag(a){var s=v.interceptorsByTag
if(!s){v.interceptorsByTag=a
return}copyProperties(a,s)}function setOrUpdateLeafTags(a){var s=v.leafTags
if(!s){v.leafTags=a
return}copyProperties(a,s)}function updateTypes(a){var s=v.types
var r=s.length
s.push.apply(s,a)
return r}function updateHolder(a,b){copyProperties(b,a)
return a}var hunkHelpers=function(){var s=function(a,b,c,d,e){return function(f,g,h,i){return installInstanceTearOff(f,g,a,b,c,d,[h],i,e,false)}},r=function(a,b,c,d){return function(e,f,g,h){return installStaticTearOff(e,f,a,b,c,[g],h,d)}}
return{inherit:inherit,inheritMany:inheritMany,mixin:mixinEasy,mixinHard:mixinHard,installStaticTearOff:installStaticTearOff,installInstanceTearOff:installInstanceTearOff,_instance_0u:s(0,0,null,["$0"],0),_instance_1u:s(0,1,null,["$1"],0),_instance_2u:s(0,2,null,["$2"],0),_instance_0i:s(1,0,null,["$0"],0),_instance_1i:s(1,1,null,["$1"],0),_instance_2i:s(1,2,null,["$2"],0),_static_0:r(0,null,["$0"],0),_static_1:r(1,null,["$1"],0),_static_2:r(2,null,["$2"],0),makeConstList:makeConstList,lazy:lazy,lazyFinal:lazyFinal,updateHolder:updateHolder,convertToFastObject:convertToFastObject,updateTypes:updateTypes,setOrUpdateInterceptorsByTag:setOrUpdateInterceptorsByTag,setOrUpdateLeafTags:setOrUpdateLeafTags}}()
function initializeDeferredHunk(a){x=v.types.length
a(hunkHelpers,v,w,$)}var J={
hJ(a,b,c,d){return{i:a,p:b,e:c,x:d}},
fR(a){var s,r,q,p,o,n="_$dart_js",m=a[v.dispatchPropertyName]
if(m==null)if($.hH==null){A.lZ()
m=a[v.dispatchPropertyName]}if(m!=null){s=m.p
if(!1===s)return m.i
if(!0===s)return a
r=Object.getPrototypeOf(a)
if(s===r)return m.i
if(m.e===r)throw A.d(A.ic("Return interceptor for "+A.q(s(a,m))))}q=a.constructor
if(q==null)p=null
else{o=$.eg
if(o==null)o=$.eg=A.fQ(n)
p=q[o]}if(p!=null)return p
p=A.m3(a)
if(p!=null)return p
if(typeof a=="function")return B.aj
s=Object.getPrototypeOf(a)
if(s==null)return B.u
if(s===Object.prototype)return B.u
if(typeof q=="function"){o=$.eg
if(o==null)o=$.eg=A.fQ(n)
Object.defineProperty(q,o,{value:B.m,enumerable:false,writable:true,configurable:true})
return B.m}return B.m},
i_(a,b){if(a<0||a>4294967295)throw A.d(A.aa(a,0,4294967295,"length",null))
return J.jR(new Array(a),b)},
hZ(a,b){if(a<0)throw A.d(A.aN("Length must be a non-negative integer: "+a,null))
return A.f(new Array(a),b.h("n<0>"))},
jR(a,b){var s=A.f(a,b.h("n<0>"))
s.$flags=1
return s},
jS(a,b){var s=t.e8
return J.ju(s.a(a),s.a(b))},
i0(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
jT(a,b){var s,r
for(s=a.length;b<s;){r=a.charCodeAt(b)
if(r!==32&&r!==13&&!J.i0(r))break;++b}return b},
jU(a,b){var s,r,q
for(s=a.length;b>0;b=r){r=b-1
if(!(r<s))return A.a(a,r)
q=a.charCodeAt(r)
if(q!==32&&q!==13&&!J.i0(q))break}return b},
bd(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.bJ.prototype
return J.cP.prototype}if(typeof a=="string")return J.aU.prototype
if(a==null)return J.bK.prototype
if(typeof a=="boolean")return J.cO.prototype
if(Array.isArray(a))return J.n.prototype
if(typeof a!="object"){if(typeof a=="function")return J.a2.prototype
if(typeof a=="symbol")return J.bl.prototype
if(typeof a=="bigint")return J.bk.prototype
return a}if(a instanceof A.j)return a
return J.fR(a)},
ao(a){if(typeof a=="string")return J.aU.prototype
if(a==null)return a
if(Array.isArray(a))return J.n.prototype
if(typeof a!="object"){if(typeof a=="function")return J.a2.prototype
if(typeof a=="symbol")return J.bl.prototype
if(typeof a=="bigint")return J.bk.prototype
return a}if(a instanceof A.j)return a
return J.fR(a)},
B(a){if(a==null)return a
if(Array.isArray(a))return J.n.prototype
if(typeof a!="object"){if(typeof a=="function")return J.a2.prototype
if(typeof a=="symbol")return J.bl.prototype
if(typeof a=="bigint")return J.bk.prototype
return a}if(a instanceof A.j)return a
return J.fR(a)},
lR(a){if(typeof a=="number")return J.bj.prototype
if(typeof a=="string")return J.aU.prototype
if(a==null)return a
if(!(a instanceof A.j))return J.bo.prototype
return a},
lS(a){if(a==null)return a
if(typeof a!="object"){if(typeof a=="function")return J.a2.prototype
if(typeof a=="symbol")return J.bl.prototype
if(typeof a=="bigint")return J.bk.prototype
return a}if(a instanceof A.j)return a
return J.fR(a)},
bz(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.bd(a).K(a,b)},
aL(a,b){if(typeof b==="number")if(Array.isArray(a)||A.m1(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.B(a).i(a,b)},
dv(a,b,c){return J.B(a).p(a,b,c)},
js(a,b){return J.B(a).O(a,b)},
jt(a){return J.lS(a).b1(a)},
ju(a,b){return J.lR(a).F(a,b)},
hc(a,b){return J.B(a).C(a,b)},
jv(a,b,c,d){return J.B(a).ai(a,b,c,d)},
ai(a){return J.bd(a).gv(a)},
hN(a){return J.ao(a).gu(a)},
jw(a){return J.ao(a).gJ(a)},
ae(a){return J.B(a).gt(a)},
aM(a){return J.ao(a).gk(a)},
jx(a){return J.bd(a).gB(a)},
jy(a){return J.B(a).gaK(a)},
jz(a,b,c){return J.B(a).R(a,b,c)},
hO(a,b){return J.B(a).G(a,b)},
bA(a){return J.bd(a).j(a)},
jA(a,b){return J.B(a).aI(a,b)},
cM:function cM(){},
cO:function cO(){},
bK:function bK(){},
bL:function bL(){},
aF:function aF(){},
d4:function d4(){},
bo:function bo(){},
a2:function a2(){},
bk:function bk(){},
bl:function bl(){},
n:function n(a){this.$ti=a},
cN:function cN(){},
dD:function dD(a){this.$ti=a},
bB:function bB(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bj:function bj(){},
bJ:function bJ(){},
cP:function cP(){},
aU:function aU(){}},A={hg:function hg(){},
jD(a,b,c){if(t.Q.b(a))return new A.c8(a,b.h("@<0>").q(c).h("c8<1,2>"))
return new A.aO(a,b.h("@<0>").q(c).h("aO<1,2>"))},
aw(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
dS(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
fH(a,b,c){return a},
hI(a){var s,r
for(s=$.a8.length,r=0;r<s;++r)if(a===$.a8[r])return!0
return!1},
dR(a,b,c,d){A.ab(b,"start")
if(c!=null){A.ab(c,"end")
if(b>c)A.by(A.aa(b,0,c,"start",null))}return new A.b2(a,b,c,d.h("b2<0>"))},
i3(a,b,c,d){if(t.Q.b(a))return new A.aR(a,b,c.h("@<0>").q(d).h("aR<1,2>"))
return new A.as(a,b,c.h("@<0>").q(d).h("as<1,2>"))},
i9(a,b,c){var s="count"
if(t.Q.b(a)){A.dw(b,s,t.S)
A.ab(b,s)
return new A.bh(a,b,c.h("bh<0>"))}A.dw(b,s,t.S)
A.ab(b,s)
return new A.av(a,b,c.h("av<0>"))},
bI(){return new A.b0("No element")},
hY(){return new A.b0("Too many elements")},
jP(){return new A.b0("Too few elements")},
aI:function aI(){},
bD:function bD(a,b){this.a=a
this.$ti=b},
aO:function aO(a,b){this.a=a
this.$ti=b},
c8:function c8(a,b){this.a=a
this.$ti=b},
c6:function c6(){},
af:function af(a,b){this.a=a
this.$ti=b},
cT:function cT(a){this.a=a},
dO:function dO(){},
k:function k(){},
Z:function Z(){},
b2:function b2(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
ar:function ar(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
as:function as(a,b,c){this.a=a
this.b=b
this.$ti=c},
aR:function aR(a,b,c){this.a=a
this.b=b
this.$ti=c},
bQ:function bQ(a,b,c){var _=this
_.a=null
_.b=a
_.c=b
_.$ti=c},
at:function at(a,b,c){this.a=a
this.b=b
this.$ti=c},
p:function p(a,b,c){this.a=a
this.b=b
this.$ti=c},
c4:function c4(a,b,c){this.a=a
this.b=b
this.$ti=c},
av:function av(a,b,c){this.a=a
this.b=b
this.$ti=c},
bh:function bh(a,b,c){this.a=a
this.b=b
this.$ti=c},
c0:function c0(a,b,c){this.a=a
this.b=b
this.$ti=c},
aS:function aS(a){this.$ti=a},
bF:function bF(a){this.$ti=a},
W:function W(){},
ct:function ct(){},
jc(a){var s=A.jb(a)
if(s!=null)return s
return"minified:"+a},
m1(a,b){var s
if(b!=null){s=b.x
if(s!=null)return s}return t.aU.b(a)},
q(a){var s
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
s=J.bA(a)
return s},
d5(a){var s,r=$.i4
if(r==null)r=$.i4=Symbol("identityHashCode")
s=a[r]
if(s==null){s=Math.random()*0x3fffffff|0
a[r]=s}return s},
kb(a,b){var s,r=/^\s*[+-]?((0x[a-f0-9]+)|(\d+)|([a-z0-9]+))\s*$/i.exec(a)
if(r==null)return null
if(3>=r.length)return A.a(r,3)
s=r[3]
if(s!=null)return parseInt(a,10)
if(r[2]!=null)return parseInt(a,16)
return null},
d6(a){var s,r,q,p
if(a instanceof A.j)return A.a7(A.a9(a),null)
s=J.bd(a)
if(s===B.ai||s===B.ak||t.ak.b(a)){r=B.n(a)
if(r!=="Object"&&r!=="")return r
q=a.constructor
if(typeof q=="function"){p=q.name
if(typeof p=="string"&&p!=="Object"&&p!=="")return p}}return A.a7(A.a9(a),null)},
i5(a){var s,r,q
if(a==null||typeof a=="number"||A.fd(a))return J.bA(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.aD)return a.j(0)
if(a instanceof A.al)return a.b_(!0)
s=$.jr()
for(r=0;r<1;++r){q=s[r].c5(a)
if(q!=null)return q}return"Instance of '"+A.d6(a)+"'"},
k1(){return Date.now()},
ka(){var s,r
if($.dN!==0)return
$.dN=1000
if(typeof window=="undefined")return
s=window
if(s==null)return
if(!!s.dartUseDateNowForTicks)return
r=s.performance
if(r==null)return
if(typeof r.now!="function")return
$.dN=1e6
$.hl=new A.dM(r)},
L(a){var s
if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){s=a-65536
return String.fromCharCode((B.c.aY(s,10)|55296)>>>0,s&1023|56320)}throw A.d(A.aa(a,0,1114111,null,null))},
bm(a){if(a.date===void 0)a.date=new Date(a.a)
return a.date},
k9(a){var s=A.bm(a).getUTCFullYear()+0
return s},
k7(a){var s=A.bm(a).getUTCMonth()+1
return s},
k3(a){var s=A.bm(a).getUTCDate()+0
return s},
k4(a){var s=A.bm(a).getUTCHours()+0
return s},
k6(a){var s=A.bm(a).getUTCMinutes()+0
return s},
k8(a){var s=A.bm(a).getUTCSeconds()+0
return s},
k5(a){var s=A.bm(a).getUTCMilliseconds()+0
return s},
k2(a){var s=a.$thrownJsError
if(s==null)return null
return A.be(s)},
i6(a,b){var s
if(a.$thrownJsError==null){s=new Error()
A.I(a,s)
a.$thrownJsError=s
s.stack=b.j(0)}},
ap(a){throw A.d(A.lF(a))},
a(a,b){if(a==null)J.aM(a)
throw A.d(A.fK(a,b))},
fK(a,b){var s,r="index"
if(!A.iJ(b))return new A.aj(!0,b,r,null)
s=J.aM(a)
if(b<0||b>=s)return A.dA(b,s,a,r)
return A.hm(b,r)},
lF(a){return new A.aj(!0,a,null,null)},
j2(a){return a},
d(a){return A.I(a,new Error())},
I(a,b){var s
if(a==null)a=new A.ax()
b.dartException=a
s=A.mb
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:s})
b.name=""}else b.toString=s
return b},
mb(){return J.bA(this.dartException)},
by(a,b){throw A.I(a,b==null?new Error():b)},
J(a,b,c){var s
if(b==null)b=0
if(c==null)c=0
s=Error()
A.by(A.kW(a,b,c),s)},
kW(a,b,c){var s,r,q,p,o,n,m,l,k
if(typeof b=="string")s=b
else{r="[]=;add;removeWhere;retainWhere;removeRange;setRange;setInt8;setInt16;setInt32;setUint8;setUint16;setUint32;setFloat32;setFloat64".split(";")
q=r.length
p=b
if(p>q){c=p/q|0
p%=q}s=r[p]}o=typeof c=="string"?c:"modify;remove from;add to".split(";")[c]
n=t.j.b(a)?"list":"ByteData"
m=a.$flags|0
l="a "
if((m&4)!==0)k="constant "
else if((m&2)!==0){k="unmodifiable "
l="an "}else k=(m&1)!==0?"fixed-length ":""
return new A.c2("'"+s+"': Cannot "+o+" "+l+k+n)},
y(a){throw A.d(A.R(a))},
ay(a){var s,r,q,p,o,n
a=A.m9(a.replace(String({}),"$receiver$"))
s=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(s==null)s=A.f([],t.s)
r=s.indexOf("\\$arguments\\$")
q=s.indexOf("\\$argumentsExpr\\$")
p=s.indexOf("\\$expr\\$")
o=s.indexOf("\\$method\\$")
n=s.indexOf("\\$receiver\\$")
return new A.dT(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),r,q,p,o,n)},
dU(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(s){return s.message}}(a)},
ib(a){return function($expr$){try{$expr$.$method$}catch(s){return s.message}}(a)},
hh(a,b){var s=b==null,r=s?null:b.method
return new A.cR(a,r,s?null:b.receiver)},
aC(a){var s
if(a==null)return new A.dL(a)
if(a instanceof A.bG){s=a.a
return A.aK(a,s==null?A.bs(s):s)}if(typeof a!=="object")return a
if("dartException" in a)return A.aK(a,a.dartException)
return A.lD(a)},
aK(a,b){if(t.C.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
lD(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
if(!("message" in a))return a
s=a.message
if("number" in a&&typeof a.number=="number"){r=a.number
q=r&65535
if((B.c.aY(r,16)&8191)===10)switch(q){case 438:return A.aK(a,A.hh(A.q(s)+" (Error "+q+")",null))
case 445:case 5007:A.q(s)
return A.aK(a,new A.bV())}}if(a instanceof TypeError){p=$.je()
o=$.jf()
n=$.jg()
m=$.jh()
l=$.jk()
k=$.jl()
j=$.jj()
$.ji()
i=$.jn()
h=$.jm()
g=p.I(s)
if(g!=null)return A.aK(a,A.hh(A.an(s),g))
else{g=o.I(s)
if(g!=null){g.method="call"
return A.aK(a,A.hh(A.an(s),g))}else if(n.I(s)!=null||m.I(s)!=null||l.I(s)!=null||k.I(s)!=null||j.I(s)!=null||m.I(s)!=null||i.I(s)!=null||h.I(s)!=null){A.an(s)
return A.aK(a,new A.bV())}}return A.aK(a,new A.db(typeof s=="string"?s:""))}if(a instanceof RangeError){if(typeof s=="string"&&s.indexOf("call stack")!==-1)return new A.c1()
s=function(b){try{return String(b)}catch(f){}return null}(a)
return A.aK(a,new A.aj(!1,null,null,typeof s=="string"?s.replace(/^RangeError:\s*/,""):s))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof s=="string"&&s==="too much recursion")return new A.c1()
return a},
be(a){var s
if(a instanceof A.bG)return a.b
if(a==null)return new A.cl(a)
s=a.$cachedTrace
if(s!=null)return s
s=new A.cl(a)
if(typeof a==="object")a.$cachedTrace=s
return s},
h4(a){if(a==null)return J.ai(a)
if(typeof a=="object")return A.d5(a)
return J.ai(a)},
lQ(a,b){var s,r,q,p=a.length
for(s=0;s<p;s=q){r=s+1
q=r+1
b.p(0,a[s],a[r])}return b},
l9(a,b,c,d,e,f){t.Z.a(a)
switch(A.D(b)){case 0:return a.$0()
case 1:return a.$1(c)
case 2:return a.$2(c,d)
case 3:return a.$3(c,d,e)
case 4:return a.$4(c,d,e,f)}throw A.d(new A.e4("Unsupported number of arguments for wrapped closure"))},
bw(a,b){var s=a.$identity
if(!!s)return s
s=A.lJ(a,b)
a.$identity=s
return s},
lJ(a,b){var s
switch(b){case 0:s=a.$0
break
case 1:s=a.$1
break
case 2:s=a.$2
break
case 3:s=a.$3
break
case 4:s=a.$4
break
default:s=null}if(s!=null)return s.bind(a)
return function(c,d,e){return function(f,g,h,i){return e(c,d,f,g,h,i)}}(a,b,A.l9)},
jI(a2){var s,r,q,p,o,n,m,l,k,j,i=a2.co,h=a2.iS,g=a2.iI,f=a2.nDA,e=a2.aI,d=a2.fs,c=a2.cs,b=d[0],a=c[0],a0=i[b],a1=a2.fT
a1.toString
s=h?Object.create(new A.d8().constructor.prototype):Object.create(new A.bg(null,null).constructor.prototype)
s.$initialize=s.constructor
r=h?function static_tear_off(){this.$initialize()}:function tear_off(a3,a4){this.$initialize(a3,a4)}
s.constructor=r
r.prototype=s
s.$_name=b
s.$_target=a0
q=!h
if(q)p=A.hT(b,a0,g,f)
else{s.$static_name=b
p=a0}s.$S=A.jE(a1,h,g)
s[a]=p
for(o=p,n=1;n<d.length;++n){m=d[n]
if(typeof m=="string"){l=i[m]
k=m
m=l}else k=""
j=c[n]
if(j!=null){if(q)m=A.hT(k,m,g,f)
s[j]=m}if(n===e)o=m}s.$C=o
s.$R=a2.rC
s.$D=a2.dV
return r},
jE(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.d("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.jB)}throw A.d("Error in functionType of tearoff")},
jF(a,b,c,d){var s=A.hS
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,s)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,s)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,s)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,s)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,s)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,s)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,s)}},
hT(a,b,c,d){if(c)return A.jH(a,b,d)
return A.jF(b.length,d,a,b)},
jG(a,b,c,d){var s=A.hS,r=A.jC
switch(b?-1:a){case 0:throw A.d(new A.d7("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,r,s)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,r,s)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,r,s)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,r,s)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,r,s)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,r,s)
default:return function(e,f,g){return function(){var q=[g(this)]
Array.prototype.push.apply(q,arguments)
return e.apply(f(this),q)}}(d,r,s)}},
jH(a,b,c){var s,r
if($.hQ==null)$.hQ=A.hP("interceptor")
if($.hR==null)$.hR=A.hP("receiver")
s=b.length
r=A.jG(s,c,a,b)
return r},
hG(a){return A.jI(a)},
jB(a,b){return A.cr(v.typeUniverse,A.a9(a.a),b)},
hS(a){return a.a},
jC(a){return a.b},
hP(a){var s,r,q,p=new A.bg("receiver","interceptor"),o=Object.getOwnPropertyNames(p)
o.$flags=1
s=o
for(o=s.length,r=0;r<o;++r){q=s[r]
if(p[q]===a)return q}throw A.d(A.aN("Field name "+a+" not found.",null))},
fQ(a){return v.getIsolateTag(a)},
mz(a,b,c){Object.defineProperty(a,b,{value:c,enumerable:false,writable:true,configurable:true})},
m3(a){var s,r,q,p,o,n=A.an($.j5.$1(a)),m=$.fL[n]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.fW[n]
if(s!=null)return s
r=v.interceptorsByTag[n]
if(r==null){q=A.hx($.j_.$2(a,n))
if(q!=null){m=$.fL[q]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.fW[q]
if(s!=null)return s
r=v.interceptorsByTag[q]
n=q}}if(r==null)return null
s=r.prototype
p=n[0]
if(p==="!"){m=A.h0(s)
$.fL[n]=m
Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}if(p==="~"){$.fW[n]=s
return s}if(p==="-"){o=A.h0(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}if(p==="+")return A.j8(a,s)
if(p==="*")throw A.d(A.ic(n))
if(v.leafTags[n]===true){o=A.h0(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}else return A.j8(a,s)},
j8(a,b){var s=Object.getPrototypeOf(a)
Object.defineProperty(s,v.dispatchPropertyName,{value:J.hJ(b,s,null,null),enumerable:false,writable:true,configurable:true})
return b},
h0(a){return J.hJ(a,!1,null,!!a.$ia3)},
m5(a,b,c){var s=b.prototype
if(v.leafTags[a]===true)return A.h0(s)
else return J.hJ(s,c,null,null)},
lZ(){if(!0===$.hH)return
$.hH=!0
A.m_()},
m_(){var s,r,q,p,o,n,m,l
$.fL=Object.create(null)
$.fW=Object.create(null)
A.lY()
s=v.interceptorsByTag
r=Object.getOwnPropertyNames(s)
if(typeof window!="undefined"){window
q=function(){}
for(p=0;p<r.length;++p){o=r[p]
n=$.ja.$1(o)
if(n!=null){m=A.m5(o,s[o],n)
if(m!=null){Object.defineProperty(n,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
q.prototype=n}}}}for(p=0;p<r.length;++p){o=r[p]
if(/^[A-Za-z_]/.test(o)){l=s[o]
s["!"+o]=l
s["~"+o]=l
s["-"+o]=l
s["+"+o]=l
s["*"+o]=l}}},
lY(){var s,r,q,p,o,n,m=B.w()
m=A.bv(B.x,A.bv(B.y,A.bv(B.o,A.bv(B.o,A.bv(B.z,A.bv(B.A,A.bv(B.B(B.n),m)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){s=dartNativeDispatchHooksTransformer
if(typeof s=="function")s=[s]
if(Array.isArray(s))for(r=0;r<s.length;++r){q=s[r]
if(typeof q=="function")m=q(m)||m}}p=m.getTag
o=m.getUnknownTag
n=m.prototypeForTag
$.j5=new A.fT(p)
$.j_=new A.fU(o)
$.ja=new A.fV(n)},
bv(a,b){return a(b)||b},
kw(a,b){var s,r
for(s=0;s<a.length;++s){r=a[s]
if(!(s<b.length))return A.a(b,s)
if(!J.bz(r,b[s]))return!1}return!0},
lM(a,b){var s=b.length,r=v.rttc[""+s+";"+a]
if(r==null)return null
if(s===0)return r
if(s===r.length)return r.apply(null,b)
return r(b)},
jV(a,b,c,d,e,f){var s=b?"m":"",r=c?"":"i",q=d?"u":"",p=e?"s":"",o=function(g,h){try{return new RegExp(g,h)}catch(n){return n}}(a,s+r+q+p+f)
if(o instanceof RegExp)return o
throw A.d(A.bi("Illegal RegExp pattern ("+String(o)+")",a))},
m9(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
U:function U(a,b){this.a=a
this.b=b},
az:function az(a){this.a=a},
cj:function cj(a){this.a=a},
bE:function bE(){},
aP:function aP(a,b,c){this.a=a
this.b=b
this.$ti=c},
cc:function cc(a,b){this.a=a
this.$ti=b},
cd:function cd(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
dM:function dM(a){this.a=a},
c_:function c_(){},
dT:function dT(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
bV:function bV(){},
cR:function cR(a,b,c){this.a=a
this.b=b
this.c=c},
db:function db(a){this.a=a},
dL:function dL(a){this.a=a},
bG:function bG(a,b){this.a=a
this.b=b},
cl:function cl(a){this.a=a
this.b=null},
aD:function aD(){},
cB:function cB(){},
cC:function cC(){},
d9:function d9(){},
d8:function d8(){},
bg:function bg(a,b){this.a=a
this.b=b},
d7:function d7(a){this.a=a},
aV:function aV(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
dG:function dG(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
bP:function bP(a,b){this.a=a
this.$ti=b},
bO:function bO(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dH:function dH(a,b){this.a=a
this.$ti=b},
aX:function aX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
aW:function aW(a,b){this.a=a
this.$ti=b},
bN:function bN(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
fT:function fT(a){this.a=a},
fU:function fU(a){this.a=a},
fV:function fV(a){this.a=a},
al:function al(){},
bq:function bq(){},
b9:function b9(){},
cQ:function cQ(a,b){var _=this
_.a=a
_.b=b
_.e=_.c=null},
ek:function ek(a){this.b=a},
hy(a,b,c){},
iC(a){return a},
jY(a,b,c){var s
A.hy(a,b,c)
s=new Uint8ClampedArray(a,b)
return s},
jZ(a,b,c){var s
A.hy(a,b,c)
s=new Uint8Array(a,b)
return s},
aA(a,b,c){if(a>>>0!==a||a>=c)throw A.d(A.fK(b,a))},
aG:function aG(){},
aZ:function aZ(){},
bT:function bT(){},
dl:function dl(a){this.a=a},
cU:function cU(){},
S:function S(){},
bS:function bS(){},
a6:function a6(){},
cV:function cV(){},
cW:function cW(){},
cX:function cX(){},
bR:function bR(){},
cY:function cY(){},
cZ:function cZ(){},
d_:function d_(){},
bU:function bU(){},
au:function au(){},
cf:function cf(){},
cg:function cg(){},
ch:function ch(){},
ci:function ci(){},
ho(a,b){var s=b.c
return s==null?b.c=A.cp(a,"K",[b.x]):s},
i8(a){var s=a.w
if(s===6||s===7)return A.i8(a.x)
return s===11||s===12},
kd(a){return a.as},
j7(a,b){var s,r=b.length
for(s=0;s<r;++s)if(!a[s].b(b[s]))return!1
return!0},
aB(a){return A.eq(v.typeUniverse,a,!1)},
bb(a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=a2.w
switch(a0){case 5:case 1:case 2:case 3:case 4:return a2
case 6:s=a2.x
r=A.bb(a1,s,a3,a4)
if(r===s)return a2
return A.io(a1,r,!0)
case 7:s=a2.x
r=A.bb(a1,s,a3,a4)
if(r===s)return a2
return A.im(a1,r,!0)
case 8:q=a2.y
p=A.bu(a1,q,a3,a4)
if(p===q)return a2
return A.cp(a1,a2.x,p)
case 9:o=a2.x
n=A.bb(a1,o,a3,a4)
m=a2.y
l=A.bu(a1,m,a3,a4)
if(n===o&&l===m)return a2
return A.ht(a1,n,l)
case 10:k=a2.x
j=a2.y
i=A.bu(a1,j,a3,a4)
if(i===j)return a2
return A.ip(a1,k,i)
case 11:h=a2.x
g=A.bb(a1,h,a3,a4)
f=a2.y
e=A.lz(a1,f,a3,a4)
if(g===h&&e===f)return a2
return A.il(a1,g,e)
case 12:d=a2.y
a4+=d.length
c=A.bu(a1,d,a3,a4)
o=a2.x
n=A.bb(a1,o,a3,a4)
if(c===d&&n===o)return a2
return A.hu(a1,n,c,!0)
case 13:b=a2.x
if(b<a4)return a2
a=a3[b-a4]
if(a==null)return a2
return a
default:throw A.d(A.cz("Attempted to substitute unexpected RTI kind "+a0))}},
bu(a,b,c,d){var s,r,q,p,o=b.length,n=A.er(o)
for(s=!1,r=0;r<o;++r){q=b[r]
p=A.bb(a,q,c,d)
if(p!==q)s=!0
n[r]=p}return s?n:b},
lA(a,b,c,d){var s,r,q,p,o,n,m=b.length,l=A.er(m)
for(s=!1,r=0;r<m;r+=3){q=b[r]
p=b[r+1]
o=b[r+2]
n=A.bb(a,o,c,d)
if(n!==o)s=!0
l.splice(r,3,q,p,n)}return s?l:b},
lz(a,b,c,d){var s,r=b.a,q=A.bu(a,r,c,d),p=b.b,o=A.bu(a,p,c,d),n=b.c,m=A.lA(a,n,c,d)
if(q===r&&o===p&&m===n)return b
s=new A.df()
s.a=q
s.b=o
s.c=m
return s},
f(a,b){a[v.arrayRti]=b
return a},
j3(a){var s=a.$S
if(s!=null){if(typeof s=="number")return A.lU(s)
return a.$S()}return null},
m0(a,b){var s
if(A.i8(b))if(a instanceof A.aD){s=A.j3(a)
if(s!=null)return s}return A.a9(a)},
a9(a){if(a instanceof A.j)return A.u(a)
if(Array.isArray(a))return A.x(a)
return A.hB(J.bd(a))},
x(a){var s=a[v.arrayRti],r=t.w
if(s==null)return r
if(s.constructor!==r.constructor)return r
return s},
u(a){var s=a.$ti
return s!=null?s:A.hB(a)},
hB(a){var s=a.constructor,r=s.$ccache
if(r!=null)return r
return A.l7(a,s)},
l7(a,b){var s=a instanceof A.aD?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,r=A.kF(v.typeUniverse,s.name)
b.$ccache=r
return r},
lU(a){var s,r=v.types,q=r[a]
if(typeof q=="string"){s=A.eq(v.typeUniverse,q,!1)
r[a]=s
return s}return q},
lT(a){return A.bc(A.u(a))},
hE(a){var s
if(a instanceof A.al)return A.lP(a.$r,a.az())
s=a instanceof A.aD?A.j3(a):null
if(s!=null)return s
if(t.dm.b(a))return J.jx(a).a
if(Array.isArray(a))return A.x(a)
return A.a9(a)},
bc(a){var s=a.r
return s==null?a.r=new A.ep(a):s},
lP(a,b){var s,r,q=b,p=q.length
if(p===0)return t.bQ
if(0>=p)return A.a(q,0)
s=A.cr(v.typeUniverse,A.hE(q[0]),"@<0>")
for(r=1;r<p;++r){if(!(r<q.length))return A.a(q,r)
s=A.ir(v.typeUniverse,s,A.hE(q[r]))}return A.cr(v.typeUniverse,s,a)},
ah(a){return A.bc(A.eq(v.typeUniverse,a,!1))},
l6(a){var s=this
s.b=A.lx(s)
return s.b(a)},
lx(a){var s,r,q,p,o
if(a===t.K)return A.lf
if(A.bf(a))return A.lj
s=a.w
if(s===6)return A.l2
if(s===1)return A.iL
if(s===7)return A.la
r=A.lv(a)
if(r!=null)return r
if(s===8){q=a.x
if(a.y.every(A.bf)){a.f="$i"+q
if(q==="h")return A.ld
if(a===t.m)return A.lc
return A.li}}else if(s===10){p=A.lM(a.x,a.y)
o=p==null?A.iL:p
return o==null?A.bs(o):o}return A.l0},
lv(a){if(a.w===8){if(a===t.S)return A.iJ
if(a===t.i||a===t.q)return A.le
if(a===t.N)return A.lh
if(a===t.y)return A.fd}return null},
l5(a){var s=this,r=A.l_
if(A.bf(s))r=A.kM
else if(s===t.K)r=A.bs
else if(A.bx(s)){r=A.l1
if(s===t.I)r=A.hv
else if(s===t.dk)r=A.hx
else if(s===t.fQ)r=A.kK
else if(s===t.cg)r=A.iw
else if(s===t.cD)r=A.kL
else if(s===t.bX)r=A.hw}else if(s===t.S)r=A.D
else if(s===t.N)r=A.an
else if(s===t.y)r=A.cu
else if(s===t.q)r=A.iv
else if(s===t.i)r=A.A
else if(s===t.m)r=A.am
s.a=r
return s.a(a)},
l0(a){var s=this
if(a==null)return A.bx(s)
return A.m2(v.typeUniverse,A.m0(a,s),s)},
l2(a){if(a==null)return!0
return this.x.b(a)},
li(a){var s,r=this
if(a==null)return A.bx(r)
s=r.f
if(a instanceof A.j)return!!a[s]
return!!J.bd(a)[s]},
ld(a){var s,r=this
if(a==null)return A.bx(r)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
s=r.f
if(a instanceof A.j)return!!a[s]
return!!J.bd(a)[s]},
lc(a){var s=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.j)return!!a[s.f]
return!0}if(typeof a=="function")return!0
return!1},
iK(a){if(typeof a=="object"){if(a instanceof A.j)return t.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
l_(a){var s=this
if(a==null){if(A.bx(s))return a}else if(s.b(a))return a
throw A.I(A.iD(a,s),new Error())},
l1(a){var s=this
if(a==null||s.b(a))return a
throw A.I(A.iD(a,s),new Error())},
iD(a,b){return new A.cn("TypeError: "+A.ie(a,A.a7(b,null)))},
ie(a,b){return A.cJ(a)+": type '"+A.a7(A.hE(a),null)+"' is not a subtype of type '"+b+"'"},
ac(a,b){return new A.cn("TypeError: "+A.ie(a,b))},
la(a){var s=this
return s.x.b(a)||A.ho(v.typeUniverse,s).b(a)},
lf(a){return a!=null},
bs(a){if(a!=null)return a
throw A.I(A.ac(a,"Object"),new Error())},
lj(a){return!0},
kM(a){return a},
iL(a){return!1},
fd(a){return!0===a||!1===a},
cu(a){if(!0===a)return!0
if(!1===a)return!1
throw A.I(A.ac(a,"bool"),new Error())},
kK(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.I(A.ac(a,"bool?"),new Error())},
A(a){if(typeof a=="number")return a
throw A.I(A.ac(a,"double"),new Error())},
kL(a){if(typeof a=="number")return a
if(a==null)return a
throw A.I(A.ac(a,"double?"),new Error())},
iJ(a){return typeof a=="number"&&Math.floor(a)===a},
D(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.I(A.ac(a,"int"),new Error())},
hv(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.I(A.ac(a,"int?"),new Error())},
le(a){return typeof a=="number"},
iv(a){if(typeof a=="number")return a
throw A.I(A.ac(a,"num"),new Error())},
iw(a){if(typeof a=="number")return a
if(a==null)return a
throw A.I(A.ac(a,"num?"),new Error())},
lh(a){return typeof a=="string"},
an(a){if(typeof a=="string")return a
throw A.I(A.ac(a,"String"),new Error())},
hx(a){if(typeof a=="string")return a
if(a==null)return a
throw A.I(A.ac(a,"String?"),new Error())},
am(a){if(A.iK(a))return a
throw A.I(A.ac(a,"JSObject"),new Error())},
hw(a){if(a==null)return a
if(A.iK(a))return a
throw A.I(A.ac(a,"JSObject?"),new Error())},
iT(a,b){var s,r,q
for(s="",r="",q=0;q<a.length;++q,r=", ")s+=r+A.a7(a[q],b)
return s},
lq(a,b){var s,r,q,p,o,n,m=a.x,l=a.y
if(""===m)return"("+A.iT(l,b)+")"
s=l.length
r=m.split(",")
q=r.length-s
for(p="(",o="",n=0;n<s;++n,o=", "){p+=o
if(q===0)p+="{"
p+=A.a7(l[n],b)
if(q>=0)p+=" "+r[q];++q}return p+"})"},
iF(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=", ",a2=null
if(a5!=null){s=a5.length
if(a4==null)a4=A.f([],t.s)
else a2=a4.length
r=a4.length
for(q=s;q>0;--q)B.a.n(a4,"T"+(r+q))
for(p=t.X,o="<",n="",q=0;q<s;++q,n=a1){m=a4.length
l=m-1-q
if(!(l>=0))return A.a(a4,l)
o=o+n+a4[l]
k=a5[q]
j=k.w
if(!(j===2||j===3||j===4||j===5||k===p))o+=" extends "+A.a7(k,a4)}o+=">"}else o=""
p=a3.x
i=a3.y
h=i.a
g=h.length
f=i.b
e=f.length
d=i.c
c=d.length
b=A.a7(p,a4)
for(a="",a0="",q=0;q<g;++q,a0=a1)a+=a0+A.a7(h[q],a4)
if(e>0){a+=a0+"["
for(a0="",q=0;q<e;++q,a0=a1)a+=a0+A.a7(f[q],a4)
a+="]"}if(c>0){a+=a0+"{"
for(a0="",q=0;q<c;q+=3,a0=a1){a+=a0
if(d[q+1])a+="required "
a+=A.a7(d[q+2],a4)+" "+d[q]}a+="}"}if(a2!=null){a4.toString
a4.length=a2}return o+"("+a+") => "+b},
a7(a,b){var s,r,q,p,o,n,m,l=a.w
if(l===5)return"erased"
if(l===2)return"dynamic"
if(l===3)return"void"
if(l===1)return"Never"
if(l===4)return"any"
if(l===6){s=a.x
r=A.a7(s,b)
q=s.w
return(q===11||q===12?"("+r+")":r)+"?"}if(l===7)return"FutureOr<"+A.a7(a.x,b)+">"
if(l===8){p=A.lC(a.x)
o=a.y
return o.length>0?p+("<"+A.iT(o,b)+">"):p}if(l===10)return A.lq(a,b)
if(l===11)return A.iF(a,b,null)
if(l===12)return A.iF(a.x,b,a.y)
if(l===13){n=a.x
m=b.length
n=m-1-n
if(!(n>=0&&n<m))return A.a(b,n)
return b[n]}return"?"},
lC(a){var s=A.jb(a)
if(s!=null)return s
return"minified:"+a},
kG(a,b){var s=a.tR[b]
while(typeof s=="string")s=a.tR[s]
return s},
kF(a,b){var s,r,q,p,o,n=a.eT,m=n[b]
if(m==null)return A.eq(a,b,!1)
else if(typeof m=="number"){s=m
r=A.cq(a,5,"#")
q=A.er(s)
for(p=0;p<s;++p)q[p]=r
o=A.cp(a,b,q)
n[b]=o
return o}else return m},
kE(a,b){return A.is(a.tR,b)},
kD(a,b){return A.is(a.eT,b)},
eq(a,b,c){var s,r=a.eC,q=r.get(b)
if(q!=null)return q
s=A.iq(a,null,b,!1)
r.set(b,s)
return s},
cr(a,b,c){var s,r,q=b.z
if(q==null)q=b.z=new Map()
s=q.get(c)
if(s!=null)return s
r=A.iq(a,b,c,!0)
q.set(c,r)
return r},
ir(a,b,c){var s,r,q,p=b.Q
if(p==null)p=b.Q=new Map()
s=c.as
r=p.get(s)
if(r!=null)return r
q=A.ht(a,b,c.w===9?c.y:[c])
p.set(s,q)
return q},
iq(a,b,c,d){return A.ku(A.ko(a,b,c,d))},
aJ(a,b){b.a=A.l5
b.b=A.l6
return b},
cq(a,b,c){var s,r,q=a.eC.get(c)
if(q!=null)return q
s=new A.ag(null,null)
s.w=b
s.as=c
r=A.aJ(a,s)
a.eC.set(c,r)
return r},
io(a,b,c){var s,r=b.as+"?",q=a.eC.get(r)
if(q!=null)return q
s=A.kB(a,b,r,c)
a.eC.set(r,s)
return s},
kB(a,b,c,d){var s,r,q
if(d){s=b.w
r=!0
if(!A.bf(b))if(!(b===t.P||b===t.T))if(s!==6)r=s===7&&A.bx(b.x)
if(r)return b
else if(s===1)return t.P}q=new A.ag(null,null)
q.w=6
q.x=b
q.as=c
return A.aJ(a,q)},
im(a,b,c){var s,r=b.as+"/",q=a.eC.get(r)
if(q!=null)return q
s=A.kz(a,b,r,c)
a.eC.set(r,s)
return s},
kz(a,b,c,d){var s,r
if(d){s=b.w
if(A.bf(b)||b===t.K)return b
else if(s===1)return A.cp(a,"K",[b])
else if(b===t.P||b===t.T)return t.eH}r=new A.ag(null,null)
r.w=7
r.x=b
r.as=c
return A.aJ(a,r)},
kC(a,b){var s,r,q=""+b+"^",p=a.eC.get(q)
if(p!=null)return p
s=new A.ag(null,null)
s.w=13
s.x=b
s.as=q
r=A.aJ(a,s)
a.eC.set(q,r)
return r},
co(a){var s,r,q,p=a.length
for(s="",r="",q=0;q<p;++q,r=",")s+=r+a[q].as
return s},
ky(a){var s,r,q,p,o,n=a.length
for(s="",r="",q=0;q<n;q+=3,r=","){p=a[q]
o=a[q+1]?"!":":"
s+=r+p+o+a[q+2].as}return s},
cp(a,b,c){var s,r,q,p=b
if(c.length>0)p+="<"+A.co(c)+">"
s=a.eC.get(p)
if(s!=null)return s
r=new A.ag(null,null)
r.w=8
r.x=b
r.y=c
if(c.length>0)r.c=c[0]
r.as=p
q=A.aJ(a,r)
a.eC.set(p,q)
return q},
ht(a,b,c){var s,r,q,p,o,n
if(b.w===9){s=b.x
r=b.y.concat(c)}else{r=c
s=b}q=s.as+(";<"+A.co(r)+">")
p=a.eC.get(q)
if(p!=null)return p
o=new A.ag(null,null)
o.w=9
o.x=s
o.y=r
o.as=q
n=A.aJ(a,o)
a.eC.set(q,n)
return n},
ip(a,b,c){var s,r,q="+"+(b+"("+A.co(c)+")"),p=a.eC.get(q)
if(p!=null)return p
s=new A.ag(null,null)
s.w=10
s.x=b
s.y=c
s.as=q
r=A.aJ(a,s)
a.eC.set(q,r)
return r},
il(a,b,c){var s,r,q,p,o,n=b.as,m=c.a,l=m.length,k=c.b,j=k.length,i=c.c,h=i.length,g="("+A.co(m)
if(j>0){s=l>0?",":""
g+=s+"["+A.co(k)+"]"}if(h>0){s=l>0?",":""
g+=s+"{"+A.ky(i)+"}"}r=n+(g+")")
q=a.eC.get(r)
if(q!=null)return q
p=new A.ag(null,null)
p.w=11
p.x=b
p.y=c
p.as=r
o=A.aJ(a,p)
a.eC.set(r,o)
return o},
hu(a,b,c,d){var s,r=b.as+("<"+A.co(c)+">"),q=a.eC.get(r)
if(q!=null)return q
s=A.kA(a,b,c,r,d)
a.eC.set(r,s)
return s},
kA(a,b,c,d,e){var s,r,q,p,o,n,m,l
if(e){s=c.length
r=A.er(s)
for(q=0,p=0;p<s;++p){o=c[p]
if(o.w===1){r[p]=o;++q}}if(q>0){n=A.bb(a,b,r,0)
m=A.bu(a,c,r,0)
return A.hu(a,n,m,c!==m)}}l=new A.ag(null,null)
l.w=12
l.x=b
l.y=c
l.as=d
return A.aJ(a,l)},
ko(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
ku(a){var s,r,q,p,o,n,m,l=a.r,k=a.s
for(s=l.length,r=0;r<s;){q=l.charCodeAt(r)
if(q>=48&&q<=57)r=A.kq(r+1,q,l,k)
else if((((q|32)>>>0)-97&65535)<26||q===95||q===36||q===124)r=A.ii(a,r,l,k,!1)
else if(q===46)r=A.ii(a,r,l,k,!0)
else{++r
switch(q){case 44:break
case 58:k.push(!1)
break
case 33:k.push(!0)
break
case 59:k.push(A.b8(a.u,a.e,k.pop()))
break
case 94:k.push(A.kC(a.u,k.pop()))
break
case 35:k.push(A.cq(a.u,5,"#"))
break
case 64:k.push(A.cq(a.u,2,"@"))
break
case 126:k.push(A.cq(a.u,3,"~"))
break
case 60:k.push(a.p)
a.p=k.length
break
case 62:A.ks(a,k)
break
case 38:A.kr(a,k)
break
case 63:p=a.u
k.push(A.io(p,A.b8(p,a.e,k.pop()),a.n))
break
case 47:p=a.u
k.push(A.im(p,A.b8(p,a.e,k.pop()),a.n))
break
case 40:k.push(-3)
k.push(a.p)
a.p=k.length
break
case 41:A.kp(a,k)
break
case 91:k.push(a.p)
a.p=k.length
break
case 93:o=k.splice(a.p)
A.ij(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-1)
break
case 123:k.push(a.p)
a.p=k.length
break
case 125:o=k.splice(a.p)
A.kv(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-2)
break
case 43:n=l.indexOf("(",r)
k.push(l.substring(r,n))
k.push(-4)
k.push(a.p)
a.p=k.length
r=n+1
break
default:throw"Bad character "+q}}}m=k.pop()
return A.b8(a.u,a.e,m)},
kq(a,b,c,d){var s,r,q=b-48
for(s=c.length;a<s;++a){r=c.charCodeAt(a)
if(!(r>=48&&r<=57))break
q=q*10+(r-48)}d.push(q)
return a},
ii(a,b,c,d,e){var s,r,q,p,o,n,m=b+1
for(s=c.length;m<s;++m){r=c.charCodeAt(m)
if(r===46){if(e)break
e=!0}else{if(!((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124))q=r>=48&&r<=57
else q=!0
if(!q)break}}p=c.substring(b,m)
if(e){s=a.u
o=a.e
if(o.w===9)o=o.x
n=A.kG(s,o.x)[p]
if(n==null)A.by('No "'+p+'" in "'+A.kd(o)+'"')
d.push(A.cr(s,o,n))}else d.push(p)
return m},
ks(a,b){var s,r=a.u,q=A.ih(a,b),p=b.pop()
if(typeof p=="string")b.push(A.cp(r,p,q))
else{s=A.b8(r,a.e,p)
switch(s.w){case 11:b.push(A.hu(r,s,q,a.n))
break
default:b.push(A.ht(r,s,q))
break}}},
kp(a,b){var s,r,q,p=a.u,o=b.pop(),n=null,m=null
if(typeof o=="number")switch(o){case-1:n=b.pop()
break
case-2:m=b.pop()
break
default:b.push(o)
break}else b.push(o)
s=A.ih(a,b)
o=b.pop()
switch(o){case-3:o=b.pop()
if(n==null)n=p.sEA
if(m==null)m=p.sEA
r=A.b8(p,a.e,o)
q=new A.df()
q.a=s
q.b=n
q.c=m
b.push(A.il(p,r,q))
return
case-4:b.push(A.ip(p,b.pop(),s))
return
default:throw A.d(A.cz("Unexpected state under `()`: "+A.q(o)))}},
kr(a,b){var s=b.pop()
if(0===s){b.push(A.cq(a.u,1,"0&"))
return}if(1===s){b.push(A.cq(a.u,4,"1&"))
return}throw A.d(A.cz("Unexpected extended operation "+A.q(s)))},
ih(a,b){var s=b.splice(a.p)
A.ij(a.u,a.e,s)
a.p=b.pop()
return s},
b8(a,b,c){if(typeof c=="string")return A.cp(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.kt(a,b,c)}else return c},
ij(a,b,c){var s,r=c.length
for(s=0;s<r;++s)c[s]=A.b8(a,b,c[s])},
kv(a,b,c){var s,r=c.length
for(s=2;s<r;s+=3)c[s]=A.b8(a,b,c[s])},
kt(a,b,c){var s,r,q=b.w
if(q===9){if(c===0)return b.x
s=b.y
r=s.length
if(c<=r)return s[c-1]
c-=r
b=b.x
q=b.w}else if(c===0)return b
if(q!==8)throw A.d(A.cz("Indexed base must be an interface type"))
s=b.y
if(c<=s.length)return s[c-1]
throw A.d(A.cz("Bad index "+c+" for "+b.j(0)))},
m2(a,b,c){var s,r=b.d
if(r==null)r=b.d=new Map()
s=r.get(c)
if(s==null){s=A.G(a,b,null,c,null)
r.set(c,s)}return s},
G(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j,i
if(b===d)return!0
if(A.bf(d))return!0
s=b.w
if(s===4)return!0
if(A.bf(b))return!1
if(b.w===1)return!0
r=s===13
if(r)if(A.G(a,c[b.x],c,d,e))return!0
q=d.w
p=t.P
if(b===p||b===t.T){if(q===7)return A.G(a,b,c,d.x,e)
return d===p||d===t.T||q===6}if(d===t.K){if(s===7)return A.G(a,b.x,c,d,e)
return s!==6}if(s===7){if(!A.G(a,b.x,c,d,e))return!1
return A.G(a,A.ho(a,b),c,d,e)}if(s===6)return A.G(a,p,c,d,e)&&A.G(a,b.x,c,d,e)
if(q===7){if(A.G(a,b,c,d.x,e))return!0
return A.G(a,b,c,A.ho(a,d),e)}if(q===6)return A.G(a,b,c,p,e)||A.G(a,b,c,d.x,e)
if(r)return!1
p=s!==11
if((!p||s===12)&&d===t.Z)return!0
o=s===10
if(o&&d===t.gT)return!0
if(q===12){if(b===t.g)return!0
if(s!==12)return!1
n=b.y
m=d.y
l=n.length
if(l!==m.length)return!1
c=c==null?n:n.concat(c)
e=e==null?m:m.concat(e)
for(k=0;k<l;++k){j=n[k]
i=m[k]
if(!A.G(a,j,c,i,e)||!A.G(a,i,e,j,c))return!1}return A.iI(a,b.x,c,d.x,e)}if(q===11){if(b===t.g)return!0
if(p)return!1
return A.iI(a,b,c,d,e)}if(s===8){if(q!==8)return!1
return A.lb(a,b,c,d,e)}if(o&&q===10)return A.lg(a,b,c,d,e)
return!1},
iI(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
if(!A.G(a3,a4.x,a5,a6.x,a7))return!1
s=a4.y
r=a6.y
q=s.a
p=r.a
o=q.length
n=p.length
if(o>n)return!1
m=n-o
l=s.b
k=r.b
j=l.length
i=k.length
if(o+j<n+i)return!1
for(h=0;h<o;++h){g=q[h]
if(!A.G(a3,p[h],a7,g,a5))return!1}for(h=0;h<m;++h){g=l[h]
if(!A.G(a3,p[o+h],a7,g,a5))return!1}for(h=0;h<i;++h){g=l[m+h]
if(!A.G(a3,k[h],a7,g,a5))return!1}f=s.c
e=r.c
d=f.length
c=e.length
for(b=0,a=0;a<c;a+=3){a0=e[a]
for(;;){if(b>=d)return!1
a1=f[b]
b+=3
if(a0<a1)return!1
a2=f[b-2]
if(a1<a0){if(a2)return!1
continue}g=e[a+1]
if(a2&&!g)return!1
g=f[b-1]
if(!A.G(a3,e[a+2],a7,g,a5))return!1
break}}while(b<d){if(f[b+1])return!1
b+=3}return!0},
lb(a,b,c,d,e){var s,r,q,p,o,n=b.x,m=d.x
while(n!==m){s=a.tR[n]
if(s==null)return!1
if(typeof s=="string"){n=s
continue}r=s[m]
if(r==null)return!1
q=r.length
p=q>0?new Array(q):v.typeUniverse.sEA
for(o=0;o<q;++o)p[o]=A.cr(a,b,r[o])
return A.iu(a,p,null,c,d.y,e)}return A.iu(a,b.y,null,c,d.y,e)},
iu(a,b,c,d,e,f){var s,r=b.length
for(s=0;s<r;++s)if(!A.G(a,b[s],d,e[s],f))return!1
return!0},
lg(a,b,c,d,e){var s,r=b.y,q=d.y,p=r.length
if(p!==q.length)return!1
if(b.x!==d.x)return!1
for(s=0;s<p;++s)if(!A.G(a,r[s],c,q[s],e))return!1
return!0},
bx(a){var s=a.w,r=!0
if(!(a===t.P||a===t.T))if(!A.bf(a))if(s!==6)r=s===7&&A.bx(a.x)
return r},
bf(a){var s=a.w
return s===2||s===3||s===4||s===5||a===t.X},
is(a,b){var s,r,q=Object.keys(b),p=q.length
for(s=0;s<p;++s){r=q[s]
a[r]=b[r]}},
er(a){return a>0?new Array(a):v.typeUniverse.sEA},
ag:function ag(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
df:function df(){this.c=this.b=this.a=null},
ep:function ep(a){this.a=a},
de:function de(){},
cn:function cn(a){this.a=a},
kh(){var s,r,q
if(self.scheduleImmediate!=null)return A.lG()
if(self.MutationObserver!=null&&self.document!=null){s={}
r=self.document.createElement("div")
q=self.document.createElement("span")
s.a=null
new self.MutationObserver(A.bw(new A.dZ(s),1)).observe(r,{childList:true})
return new A.dY(s,r,q)}else if(self.setImmediate!=null)return A.lH()
return A.lI()},
ki(a){self.scheduleImmediate(A.bw(new A.e_(t.M.a(a)),0))},
kj(a){self.setImmediate(A.bw(new A.e0(t.M.a(a)),0))},
kk(a){A.hp(B.ac,t.M.a(a))},
hp(a,b){return A.kx(a.a/1000|0,b)},
kx(a,b){var s=new A.en()
s.bi(a,b)
return s},
P(a){return new A.c5(new A.w($.v,a.h("w<0>")),a.h("c5<0>"))},
O(a,b){a.$2(0,null)
b.b=!0
return b.a},
F(a,b){A.kN(a,b)},
N(a,b){b.ad(a)},
M(a,b){b.ae(A.aC(a),A.be(a))},
kN(a,b){var s,r,q=new A.eP(b),p=new A.eQ(b)
if(a instanceof A.w)a.aZ(q,p,t.z)
else{s=t.z
if(a instanceof A.w)a.a7(q,p,s)
else{r=new A.w($.v,t._)
r.a=8
r.c=a
r.aZ(q,p,s)}}},
Q(a){var s=function(b,c){return function(d,e){while(true){try{b(d,e)
break}catch(r){e=r
d=c}}}}(a,1)
return $.v.b6(new A.fA(s),t.o,t.S,t.z)},
ik(a,b,c){return 0},
cA(a){var s
if(t.C.b(a)){s=a.gX()
if(s!=null)return s}return B.j},
jO(a,b){var s,r,q,p,o,n,m,l=null
try{l=a.$0()}catch(q){s=A.aC(q)
r=A.be(q)
p=new A.w($.v,b.h("w<0>"))
o=s
n=r
m=A.iG(o,n)
o=new A.a0(o,n==null?A.cA(o):n)
p.Z(o)
return p}if(b.h("K<0>").b(l))p=l
else{p=l
o=new A.w($.v,b.h("w<0>"))
b.a(p)
o.a=8
o.c=p
p=o}return p},
jN(a,b){var s
if(!b.b(null))throw A.d(A.hd(null,"computation","The type parameter is not nullable"))
s=new A.w($.v,b.h("w<0>"))
A.kg(a,new A.dz(null,s,b))
return s},
iG(a,b){if($.v===B.d)return null
return null},
iH(a,b){if($.v!==B.d)A.iG(a,b)
if(b==null)if(t.C.b(a)){b=a.gX()
if(b==null){A.i6(a,B.j)
b=B.j}}else b=B.j
else if(t.C.b(a))A.i6(a,b)
return new A.a0(a,b)},
e8(a,b,c){var s,r,q,p,o={},n=o.a=a
for(s=t._;r=n.a,(r&4)!==0;n=a){a=s.a(n.c)
o.a=a}if(n===b){s=A.ke()
b.Z(new A.a0(new A.aj(!0,n,null,"Cannot complete a future with itself"),s))
return}q=b.a&1
s=n.a=r|q
if((s&24)===0){p=t.F.a(b.c)
b.a=b.a&1|4
b.c=n
n.aX(p)
return}if(!c)if(b.c==null)n=(s&16)===0||q!==0
else n=!1
else n=!0
if(n){p=b.a0()
b.aa(o.a)
A.b6(b,p)
return}b.a^=2
A.dq(null,null,b.b,t.M.a(new A.e9(o,b)))},
b6(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d={},c=d.a=a
for(s=t.t,r=t.F;;){q={}
p=c.a
o=(p&16)===0
n=!o
if(b==null){if(n&&(p&1)===0){m=s.a(c.c)
A.hD(m.a,m.b)}return}q.a=b
l=b.a
for(c=b;l!=null;c=l,l=k){c.a=null
A.b6(d.a,c)
q.a=l
k=l.a}p=d.a
j=p.c
q.b=n
q.c=j
if(o){i=c.c
i=(i&1)!==0||(i&15)===8}else i=!0
if(i){h=c.b.b
if(n){p=p.b===h
p=!(p||p)}else p=!1
if(p){s.a(j)
A.hD(j.a,j.b)
return}g=$.v
if(g!==h)$.v=h
else g=null
c=c.c
if((c&15)===8)new A.ed(q,d,n).$0()
else if(o){if((c&1)!==0)new A.ec(q,j).$0()}else if((c&2)!==0)new A.eb(d,q).$0()
if(g!=null)$.v=g
c=q.c
if(c instanceof A.w){p=q.a.$ti
p=p.h("K<2>").b(c)||!p.y[1].b(c)}else p=!1
if(p){f=q.a.b
if((c.a&24)!==0){e=r.a(f.c)
f.c=null
b=f.ab(e)
f.a=c.a&30|f.a&1
f.c=c.c
d.a=c
continue}else A.e8(c,f,!0)
return}}f=q.a.b
e=r.a(f.c)
f.c=null
b=f.ab(e)
c=q.b
p=q.c
if(!c){f.$ti.c.a(p)
f.a=8
f.c=p}else{s.a(p)
f.a=f.a&1|16
f.c=p}d.a=f
c=f}},
lr(a,b){var s
if(t.R.b(a))return b.b6(a,t.z,t.K,t.l)
s=t.v
if(s.b(a))return s.a(a)
throw A.d(A.hd(a,"onError",u.c))},
ln(){var s,r
for(s=$.bt;s!=null;s=$.bt){$.cw=null
r=s.b
$.bt=r
if(r==null)$.cv=null
s.a.$0()}},
ly(){$.hC=!0
try{A.ln()}finally{$.cw=null
$.hC=!1
if($.bt!=null)$.hL().$1(A.j0())}},
iV(a){var s=new A.dc(a),r=$.cv
if(r==null){$.bt=$.cv=s
if(!$.hC)$.hL().$1(A.j0())}else $.cv=r.b=s},
lu(a){var s,r,q,p=$.bt
if(p==null){A.iV(a)
$.cw=$.cv
return}s=new A.dc(a)
r=$.cw
if(r==null){s.b=p
$.bt=$.cw=s}else{q=r.b
s.b=q
$.cw=r.b=s
if(q==null)$.cv=s}},
mi(a,b){A.fH(a,"stream",t.K)
return new A.dj(b.h("dj<0>"))},
kg(a,b){var s=$.v
if(s===B.d)return A.hp(a,t.M.a(b))
return A.hp(a,t.M.a(s.b2(b)))},
hD(a,b){A.lu(new A.fu(a,b))},
iR(a,b,c,d,e){var s,r=$.v
if(r===c)return d.$0()
$.v=c
s=r
try{r=d.$0()
return r}finally{$.v=s}},
lt(a,b,c,d,e,f,g){var s,r=$.v
if(r===c)return d.$1(e)
$.v=c
s=r
try{r=d.$1(e)
return r}finally{$.v=s}},
ls(a,b,c,d,e,f,g,h,i){var s,r=$.v
if(r===c)return d.$2(e,f)
$.v=c
s=r
try{r=d.$2(e,f)
return r}finally{$.v=s}},
dq(a,b,c,d){t.M.a(d)
if(B.d!==c){d=c.b2(d)
d=d}A.iV(d)},
dZ:function dZ(a){this.a=a},
dY:function dY(a,b,c){this.a=a
this.b=b
this.c=c},
e_:function e_(a){this.a=a},
e0:function e0(a){this.a=a},
en:function en(){},
eo:function eo(a,b){this.a=a
this.b=b},
c5:function c5(a,b){this.a=a
this.b=!1
this.$ti=b},
eP:function eP(a){this.a=a},
eQ:function eQ(a){this.a=a},
fA:function fA(a){this.a=a},
cm:function cm(a,b){var _=this
_.a=a
_.e=_.d=_.c=_.b=null
_.$ti=b},
br:function br(a,b){this.a=a
this.$ti=b},
a0:function a0(a,b){this.a=a
this.b=b},
dz:function dz(a,b,c){this.a=a
this.b=b
this.c=c},
c7:function c7(){},
b3:function b3(a,b){this.a=a
this.$ti=b},
b5:function b5(a,b,c,d,e){var _=this
_.a=null
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
w:function w(a,b){var _=this
_.a=0
_.b=a
_.c=null
_.$ti=b},
e5:function e5(a,b){this.a=a
this.b=b},
ea:function ea(a,b){this.a=a
this.b=b},
e9:function e9(a,b){this.a=a
this.b=b},
e7:function e7(a,b){this.a=a
this.b=b},
e6:function e6(a,b){this.a=a
this.b=b},
ed:function ed(a,b,c){this.a=a
this.b=b
this.c=c},
ee:function ee(a,b){this.a=a
this.b=b},
ef:function ef(a){this.a=a},
ec:function ec(a,b){this.a=a
this.b=b},
eb:function eb(a,b){this.a=a
this.b=b},
dc:function dc(a){this.a=a
this.b=null},
dj:function dj(a){this.$ti=a},
cs:function cs(){},
di:function di(){},
em:function em(a,b){this.a=a
this.b=b},
fu:function fu(a,b){this.a=a
this.b=b},
ig(a,b){var s=a[b]
return s===a?null:s},
hr(a,b,c){if(c==null)a[b]=a
else a[b]=c},
hq(){var s=Object.create(null)
A.hr(s,"<non-identifier-key>",s)
delete s["<non-identifier-key>"]
return s},
Y(a,b,c){return b.h("@<0>").q(c).h("i2<1,2>").a(A.lQ(a,new A.aV(b.h("@<0>").q(c).h("aV<1,2>"))))},
aq(a,b){return new A.aV(a.h("@<0>").q(b).h("aV<1,2>"))},
jW(a){return new A.ce(a.h("ce<0>"))},
hs(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
kn(a,b,c){var s=new A.b7(a,b,c.h("b7<0>"))
s.c=a.e
return s},
hj(a){var s,r
if(A.hI(a))return"{...}"
s=new A.b1("")
try{r={}
B.a.n($.a8,a)
s.a+="{"
r.a=!0
a.P(0,new A.dJ(r,s))
s.a+="}"}finally{if(0>=$.a8.length)return A.a($.a8,-1)
$.a8.pop()}r=s.a
return r.charCodeAt(0)==0?r:r},
c9:function c9(){},
bp:function bp(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
ca:function ca(a,b){this.a=a
this.$ti=b},
cb:function cb(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
ce:function ce(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
dg:function dg(a){this.a=a
this.b=null},
b7:function b7(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
o:function o(){},
aY:function aY(){},
dI:function dI(a){this.a=a},
dJ:function dJ(a,b){this.a=a
this.b=b},
bn:function bn(){},
ck:function ck(){},
i1(a,b,c){return new A.bM(a,b)},
kV(a){return a.V()},
kl(a,b){return new A.eh(a,[],A.lK())},
km(a,b,c){var s,r=new A.b1(""),q=A.kl(r,b)
q.al(a)
s=r.a
return s.charCodeAt(0)==0?s:s},
cD:function cD(){},
cG:function cG(){},
bM:function bM(a,b){this.a=a
this.b=b},
cS:function cS(a,b){this.a=a
this.b=b},
dE:function dE(){},
dF:function dF(a){this.b=a},
ei:function ei(){},
ej:function ej(a,b){this.a=a
this.b=b},
eh:function eh(a,b,c){this.c=a
this.a=b
this.b=c},
j6(a){var s=A.kb(a,null)
if(s!=null)return s
throw A.d(A.bi(a,null))},
jL(a,b){a=A.I(a,new Error())
if(a==null)a=A.bs(a)
a.stack=b.j(0)
throw a},
hi(a,b,c,d){var s,r=J.i_(a,d)
if(a!==0&&b!=null)for(s=0;s<a;++s)r[s]=b
return r},
jX(a,b,c){var s,r,q=A.f([],c.h("n<0>"))
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.y)(a),++r)B.a.n(q,c.a(a[r]))
q.$flags=1
return q},
a4(a,b){var s,r
if(Array.isArray(a))return A.f(a.slice(0),b.h("n<0>"))
s=A.f([],b.h("n<0>"))
for(r=J.ae(a);r.l();)B.a.n(s,r.gm())
return s},
i7(a){return new A.cQ(a,A.jV(a,!1,!0,!1,!1,""))},
ia(a,b,c){var s=J.ae(b)
if(!s.l())return a
if(c.length===0){do a+=A.q(s.gm())
while(s.l())}else{a+=A.q(s.gm())
while(s.l())a=a+c+A.q(s.gm())}return a},
ke(){return A.be(new Error())},
jJ(a){var s=Math.abs(a),r=a<0?"-":""
if(s>=1000)return""+a
if(s>=100)return r+"0"+s
if(s>=10)return r+"00"+s
return r+"000"+s},
hU(a){if(a>=100)return""+a
if(a>=10)return"0"+a
return"00"+a},
cH(a){if(a>=10)return""+a
return"0"+a},
hX(a,b){var s,r,q=A.aq(t.N,b)
for(s=0;s<35;++s){r=a[s]
q.p(0,r.b,r)}return q},
cJ(a){if(typeof a=="number"||A.fd(a)||a==null)return J.bA(a)
if(typeof a=="string")return JSON.stringify(a)
return A.i5(a)},
jM(a,b){A.fH(a,"error",t.K)
A.fH(b,"stackTrace",t.l)
A.jL(a,b)},
cz(a){return new A.cy(a)},
aN(a,b){return new A.aj(!1,null,b,a)},
hd(a,b,c){return new A.aj(!0,a,b,c)},
dw(a,b,c){return a},
hm(a,b){return new A.bY(null,null,!0,a,b,"Value not in range")},
aa(a,b,c,d,e){return new A.bY(b,c,!0,a,d,"Invalid value")},
hn(a,b,c){if(0>a||a>c)throw A.d(A.aa(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.d(A.aa(b,a,c,"end",null))
return b}return c},
ab(a,b){if(a<0)throw A.d(A.aa(a,0,null,b,null))
return a},
dA(a,b,c,d){return new A.cL(b,!0,a,d,"Index out of range")},
c3(a){return new A.c2(a)},
ic(a){return new A.da(a)},
dP(a){return new A.b0(a)},
R(a){return new A.cF(a)},
bi(a,b){return new A.ak(a,b)},
jQ(a,b,c){var s,r
if(A.hI(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}s=A.f([],t.s)
B.a.n($.a8,a)
try{A.lk(a,s)}finally{if(0>=$.a8.length)return A.a($.a8,-1)
$.a8.pop()}r=A.ia(b,t.V.a(s),", ")+c
return r.charCodeAt(0)==0?r:r},
hf(a,b,c){var s,r
if(A.hI(a))return b+"..."+c
s=new A.b1(b)
B.a.n($.a8,a)
try{r=s
r.a=A.ia(r.a,a,", ")}finally{if(0>=$.a8.length)return A.a($.a8,-1)
$.a8.pop()}s.a+=c
r=s.a
return r.charCodeAt(0)==0?r:r},
lk(a,b){var s,r,q,p,o,n,m,l=a.gt(a),k=0,j=0
for(;;){if(!(k<80||j<3))break
if(!l.l())return
s=A.q(l.gm())
B.a.n(b,s)
k+=s.length+2;++j}if(!l.l()){if(j<=5)return
if(0>=b.length)return A.a(b,-1)
r=b.pop()
if(0>=b.length)return A.a(b,-1)
q=b.pop()}else{p=l.gm();++j
if(!l.l()){if(j<=4){B.a.n(b,A.q(p))
return}r=A.q(p)
if(0>=b.length)return A.a(b,-1)
q=b.pop()
k+=r.length+2}else{o=l.gm();++j
for(;l.l();p=o,o=n){n=l.gm();++j
if(j>100){for(;;){if(!(k>75&&j>3))break
if(0>=b.length)return A.a(b,-1)
k-=b.pop().length+2;--j}B.a.n(b,"...")
return}}q=A.q(p)
r=A.q(o)
k+=r.length+q.length+4}}if(j>b.length+2){k+=5
m="..."}else m=null
for(;;){if(!(k>80&&b.length>3))break
if(0>=b.length)return A.a(b,-1)
k-=b.pop().length+2
if(m==null){k+=5
m="..."}}if(m!=null)B.a.n(b,m)
B.a.n(b,q)
B.a.n(b,r)},
hk(a,b,c,d){var s
if(B.i===c){s=B.c.gv(a)
b=J.ai(b)
return A.dS(A.aw(A.aw($.du(),s),b))}if(B.i===d){s=B.c.gv(a)
b=J.ai(b)
c=J.ai(c)
return A.dS(A.aw(A.aw(A.aw($.du(),s),b),c))}s=B.c.gv(a)
b=J.ai(b)
c=J.ai(c)
d=J.ai(d)
d=A.dS(A.aw(A.aw(A.aw(A.aw($.du(),s),b),c),d))
return d},
k_(a){var s,r,q=$.du()
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.y)(a),++r)q=A.aw(q,J.ai(a[r]))
return A.dS(q)},
aQ:function aQ(a,b,c){this.a=a
this.b=b
this.c=c},
aE:function aE(a){this.a=a},
dd:function dd(){},
z:function z(){},
cy:function cy(a){this.a=a},
ax:function ax(){},
aj:function aj(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bY:function bY(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
cL:function cL(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
c2:function c2(a){this.a=a},
da:function da(a){this.a=a},
b0:function b0(a){this.a=a},
cF:function cF(a){this.a=a},
d0:function d0(){},
c1:function c1(){},
e4:function e4(a){this.a=a},
ak:function ak(a,b){this.a=a
this.b=b},
e:function e(){},
X:function X(a,b,c){this.a=a
this.b=b
this.$ti=c},
E:function E(){},
j:function j(){},
dk:function dk(){},
dQ:function dQ(){this.b=this.a=0},
b1:function b1(a){this.a=a},
cK:function cK(a,b,c){this.a=a
this.b=b
this.$ti=c},
dK:function dK(a){this.a=a},
hA(a){var s
if(typeof a=="function")throw A.d(A.aN("Attempting to rewrap a JS function.",null))
s=function(b,c){return function(d){return b(c,d,arguments.length)}}(A.kQ,a)
s[$.dt()]=a
return s},
f9(a){var s
if(typeof a=="function")throw A.d(A.aN("Attempting to rewrap a JS function.",null))
s=function(b,c){return function(d,e){return b(c,d,e,arguments.length)}}(A.kR,a)
s[$.dt()]=a
return s},
kP(a){return t.Z.a(a).$0()},
kQ(a,b,c){t.Z.a(a)
if(A.D(c)>=1)return a.$1(b)
return a.$0()},
kR(a,b,c,d){t.Z.a(a)
A.D(d)
if(d>=2)return a.$2(b,c)
if(d===1)return a.$1(b)
return a.$0()},
iO(a){return a==null||A.fd(a)||typeof a=="number"||typeof a=="string"||t.gj.b(a)||t.p.b(a)||t.go.b(a)||t.dQ.b(a)||t.h7.b(a)||t.an.b(a)||t.bv.b(a)||t.h4.b(a)||t.gN.b(a)||t.dI.b(a)||t.fd.b(a)},
fX(a){if(A.iO(a))return a
return new A.fY(new A.bp(t.A)).$1(a)},
m8(a,b){var s=new A.w($.v,b.h("w<0>")),r=new A.b3(s,b.h("b3<0>"))
a.then(A.bw(new A.h6(r,b),1),A.bw(new A.h7(r),1))
return s},
iN(a){return a==null||typeof a==="boolean"||typeof a==="number"||typeof a==="string"||a instanceof Int8Array||a instanceof Uint8Array||a instanceof Uint8ClampedArray||a instanceof Int16Array||a instanceof Uint16Array||a instanceof Int32Array||a instanceof Uint32Array||a instanceof Float32Array||a instanceof Float64Array||a instanceof ArrayBuffer||a instanceof DataView},
j4(a){if(A.iN(a))return a
return new A.fI(new A.bp(t.A)).$1(a)},
fY:function fY(a){this.a=a},
h6:function h6(a,b){this.a=a
this.b=b},
h7:function h7(a){this.a=a},
fI:function fI(a){this.a=a},
ad(a){var s=Math.floor(a)
return B.b.E(a-s>=0.5?s+1:s)},
lm(a1,a2,a3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=a2*a3,a=new Uint8Array(b),a0=new Uint8Array(b)
for(s=a3-3,r=a2-3,q=a1.length,p=3;p<s;++p)for(o=p*a2,n=3;n<r;++n){m=o+n
if(!(m>=0&&m<q))return A.a(a1,m)
l=a1[m]
for(k=1;k<=3;++k){if(!(m<b))return A.a(a,m)
if(a[m]===0){j=k*a2
i=m-j
if(!(i>=0&&i<q))return A.a(a1,i)
h=a1[i]
j=m+j
if(!(j>=0&&j<q))return A.a(a1,j)
g=a1[j]
if(Math.abs(h-g)<=40){j=h<g
f=j?h:g
e=j?g:h
d=f-l
c=l-e
if((d>c?d:c)>8){if(!(m<b))return A.a(a,m)
a[m]=1}}}if(!(m<b))return A.a(a0,m)
if(a0[m]===0){j=m-k
if(!(j>=0))return A.a(a1,j)
h=a1[j]
j=m+k
if(!(j<q))return A.a(a1,j)
g=a1[j]
if(Math.abs(h-g)<=40){j=h<g
f=j?h:g
e=j?g:h
d=f-l
c=l-e
if((d>c?d:c)>8){if(!(m<b))return A.a(a0,m)
a0[m]=1}}}}}return A.f([a,a0],t.h)},
ba(a,b,c,d,e,f,g,a0){var s,r,q,p,o,n,m,l,k,j,i=e*f,h=new Uint8Array(i)
if(a0)for(i=a.length,s=0;s<f;++s){r=(d+s)*b+c
for(q=s*e,p=-1,o=0;o<=e;++o){if(o<e){n=r+o
if(!(n>=0&&n<i))return A.a(a,n)
m=a[n]!==0}else m=!1
if(m&&p<0)p=o
if(!m&&p>=0){if(o-p>=g)B.h.D(h,q+p,q+o,1)
p=-1}}}else{p=new Int32Array(e)
B.f.D(p,0,e,-1)
for(q=a.length,s=0;s<=f;++s){r=(d+s)*b+c
for(n=s<f,o=0;o<e;++o){if(n){l=r+o
if(!(l>=0&&l<q))return A.a(a,l)
m=a[l]!==0}else m=!1
k=p[o]
if(m&&k<0){if(!(o<e))return A.a(p,o)
p[o]=s}if(!m&&k>=0){if(s-k>=g)for(j=k;j<s;++j){l=j*e+o
if(!(l>=0&&l<i))return A.a(h,l)
h[l]=1}if(!(o<e))return A.a(p,o)
p[o]=-1}}}}return h},
lo(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=-1e9,g=b*c,f=new Uint8Array(g),e=new Uint8Array(g)
for(s=b-1,r=a.length,q=0;q<c;++q){p=q*b
for(o=s,n=0;o>=0;--o){m=p+o
if(!(m>=0&&m<r))return A.a(a,m)
n=a[m]!==0?n+1:0
if(n>=d){if(!(m<g))return A.a(f,m)
f[m]=1}}}n=new Int32Array(b)
for(q=c-1;q>=0;--q){p=q*b
for(s=0;s<b;++s){r=p+s
if(!(r>=0&&r<g))return A.a(f,r)
l=f[r]!==0?n[s]+1:0
if(!(s<b))return A.a(n,s)
n[s]=l
if(l>=d){if(!(r<g))return A.a(e,r)
e[r]=1}}}k=new Uint8Array(g)
j=new Uint8Array(g)
for(q=0;q<c;++q){p=q*b
for(i=h,s=0;s<b;++s){r=p+s
if(!(r>=0&&r<g))return A.a(e,r)
if(e[r]!==0)i=s
if(s-i<d){if(!(r<g))return A.a(k,r)
k[r]=1}}}i=new Int32Array(b)
B.f.D(i,0,b,h)
for(q=0;q<c;++q){p=q*b
for(s=0;s<b;++s){r=p+s
if(!(r>=0&&r<g))return A.a(k,r)
if(k[r]!==0){if(!(s<b))return A.a(i,s)
i[s]=q}if(q-i[s]<d){if(!(r<g))return A.a(j,r)
j[r]=1}}}return j},
iB(a,b,a0,a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=-1e9,e=b*a0,d=new Uint8Array(e),c=new Uint8Array(e)
for(s=b+a1,r=a.length,q=2*a1,p=0;p<a0;++p){o=p*b
for(n=f,m=0;m<s;++m){if(m<b){l=o+m
if(!(l>=0&&l<r))return A.a(a,l)
l=a[l]!==0}else l=!1
if(l)n=m
k=m-a1
if(k>=0&&m-n<=q){l=o+k
if(!(l>=0&&l<e))return A.a(d,l)
d[l]=1}}}n=new Int32Array(b)
B.f.D(n,0,b,f)
for(s=a0+a1,p=0;p<s;++p){j=p-a1
for(r=j>=0,l=p<a0,i=p*b,h=j*b,m=0;m<b;++m){if(l){g=i+m
if(!(g>=0&&g<e))return A.a(d,g)
g=d[g]!==0}else g=!1
if(g){if(!(m<b))return A.a(n,m)
n[m]=p}if(r&&p-n[m]<=q){g=h+m
if(!(g>=0&&g<e))return A.a(c,g)
c[g]=1}}}return c},
iy(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j=new Uint8Array(A.iC(a))
if(e)for(s=a.length,r=0;r<c;++r){q=r*b
for(p=-1,o=0;o<b;++o){n=q+o
if(!(n>=0&&n<s))return A.a(a,n)
if(a[n]===0)continue
if(p>=0){m=o-p
m=m>1&&m-1<=d}else m=!1
if(m)B.h.D(j,q+p+1,n,1)
p=o}}else{p=new Int32Array(b)
B.f.D(p,0,b,-1)
for(s=a.length,n=j.$flags|0,r=0;r<c;++r){q=r*b
for(o=0;o<b;++o){m=q+o
if(!(m>=0&&m<s))return A.a(a,m)
if(a[m]===0)continue
l=p[o]
if(l>=0){m=r-l
m=m>1&&m-1<=d}else m=!1
if(m)for(k=l+1;k<r;++k){m=k*b+o
n&2&&A.J(j)
if(!(m>=0&&m<j.length))return A.a(j,m)
j[m]=1}if(!(o<b))return A.a(p,o)
p[o]=r}}}return j},
eS(b1,b2,b3,b4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7=b2*b3,a8=new Int32Array(a7),a9=new Int32Array(1024),b0=new Int32Array(4)
for(s=b1.length,r=b2-1,q=1,p=0;p<b3;++p)for(o=p>0,n=p*b2,m=0;m<b2;++m){l=n+m
if(!(l>=0&&l<s))return A.a(b1,l)
if(b1[l]===0)continue
k=m>0
if(k){j=l-1
if(!(j>=0&&j<a7))return A.a(a8,j)
j=a8[j]!==0}else j=!1
if(j){j=l-1
if(!(j>=0&&j<a7))return A.a(a8,j)
j=a8[j]
if(0>=4)return A.a(b0,0)
b0[0]=j
i=1}else i=0
if(o){j=l-b2
if(!(j>=0&&j<a7))return A.a(a8,j)
h=a8[j]
if(h!==0){g=i+1
if(!(i<4))return A.a(b0,i)
b0[i]=h
i=g}h=!1
if(b4)if(k){k=j-1
if(!(k>=0&&k<a7))return A.a(a8,k)
k=a8[k]!==0}else k=h
else k=h
if(k){g=i+1
k=j-1
if(!(k>=0&&k<a7))return A.a(a8,k)
k=a8[k]
if(!(i<4))return A.a(b0,i)
b0[i]=k
i=g}k=!1
if(b4)if(m<r){k=j+1
if(!(k<a7))return A.a(a8,k)
k=a8[k]!==0}if(k){g=i+1
k=j+1
if(!(k<a7))return A.a(a8,k)
k=a8[k]
if(!(i<4))return A.a(b0,i)
b0[i]=k
i=g}}if(i===0){k=a9.length
if(q===k){f=new Int32Array(k*2)
B.f.be(f,0,q,a9)
a9=f}a9.$flags&2&&A.J(a9)
if(!(q>=0&&q<a9.length))return A.a(a9,q)
a9[q]=q
if(!(l<a7))return A.a(a8,l)
a8[l]=q;++q}else{e=b0[0]
for(k=a9.length,j=a9.$flags|0,d=0;d<i;++d){c=b0[d]
for(;;){if(!(c>=0&&c<k))return A.a(a9,c)
h=a9[c]
if(!(h!==c))break
if(!(h>=0&&h<k))return A.a(a9,h)
h=a9[h]
j&2&&A.J(a9)
a9[c]=h
c=a9[c]}if(c<e)e=c}if(!(l<a7))return A.a(a8,l)
a8[l]=e
for(h=a9.$flags|0,d=0;d<i;++d){b=b0[d]
c=e
for(;;){if(!(c>=0&&c<k))return A.a(a9,c)
a=a9[c]
if(!(a!==c))break
if(!(a>=0&&a<k))return A.a(a9,a)
a=a9[a]
j&2&&A.J(a9)
a9[c]=a
c=a9[c]}for(;;){if(!(b>=0&&b<k))return A.a(a9,b)
a=a9[b]
if(!(a!==b))break
if(!(a>=0&&a<k))return A.a(a9,a)
a=a9[a]
j&2&&A.J(a9)
a9[b]=a
b=a9[b]}if(c!==b)if(c>b){h&2&&A.J(a9)
a9[c]=b}else{h&2&&A.J(a9)
a9[b]=c}}}}a0=new Int32Array(q)
B.f.D(a0,0,q,-1)
a1=new Int32Array(q)
a2=new Int32Array(q)
a3=new Int32Array(q)
a4=A.f([],t.Y)
for(s=a9.length,r=a9.$flags|0,p=0;p<b3;++p)for(o=p*b2,m=0;m<b2;++m){l=o+m
if(!(l>=0&&l<a7))return A.a(a8,l)
a5=a8[l]
if(a5===0)continue
for(;;){if(!(a5>=0&&a5<s))return A.a(a9,a5)
n=a9[a5]
if(!(n!==a5))break
if(!(n>=0&&n<s))return A.a(a9,n)
n=a9[n]
r&2&&A.J(a9)
a9[a5]=n
a5=a9[a5]}if(!(l<a7))return A.a(a8,l)
a8[l]=a5
if(!(a5<q))return A.a(a0,a5)
n=a0[a5]
if(n<0){if(!(a5<q))return A.a(a0,a5)
a0[a5]=m
if(!(a5<q))return A.a(a1,a5)
a1[a5]=p
if(!(a5<q))return A.a(a2,a5)
a2[a5]=m
if(!(a5<q))return A.a(a3,a5)
a3[a5]=p
B.a.n(a4,a5)}else{if(m<n){if(!(a5<q))return A.a(a0,a5)
a0[a5]=m}if(!(a5<q))return A.a(a2,a5)
if(m>a2[a5]){if(!(a5<q))return A.a(a2,a5)
a2[a5]=m}if(!(a5<q))return A.a(a1,a5)
if(p<a1[a5]){if(!(a5<q))return A.a(a1,a5)
a1[a5]=p}if(!(a5<q))return A.a(a3,a5)
if(p>a3[a5]){if(!(a5<q))return A.a(a3,a5)
a3[a5]=p}}}a7=A.f([],t.aM)
for(s=a4.length,a6=0;a6<a4.length;a4.length===s||(0,A.y)(a4),++a6){a5=a4[a6]
if(!(a5>=0&&a5<q))return A.a(a0,a5)
r=a0[a5]
if(!(a5<q))return A.a(a1,a5)
o=a1[a5]
if(!(a5<q))return A.a(a2,a5)
n=a2[a5]
if(!(a5<q))return A.a(a3,a5)
a7.push(new A.b4(r,o,n-r+1,a3[a5]-o+1,a5))}return new A.e1(a8,a7)},
iP(a,b){var s,r,q,p,o=A.f([],t.n)
for(s=a.length,r=-1,q=0;q<=s;++q){p=q<s&&a[q]>=b
if(p&&r<0)r=q
if(!p&&r>=0){B.a.n(o,(r+q-1)/2)
r=-1}}return o},
iQ(a,b){var s,r,q,p,o=t.n,n=A.f([],o),m=A.f([],o)
for(o=a.length,s=-1,r=0,q=0;q<=o;++q){p=q<o&&a[q]>=b
if(p&&s<0){s=q
r=0}if(p){if(!(q<o))return A.a(a,q)
r=Math.max(r,a[q])}if(!p&&s>=0){B.a.n(n,(s+q-1)/2)
B.a.n(m,r)
s=-1}}return new A.U(n,m)},
hF(a,b,c){var s,r,q,p,o=a.length,n=J.hZ(o,t.S)
for(s=0;s<o;++s)n[s]=s
B.a.a9(n,new A.fx(b))
r=A.f([],t.Y)
for(q=n.length,p=0;p<n.length;n.length===q||(0,A.y)(n),++p){s=n[p]
if(B.a.ah(r,new A.fy(a,s,c)))B.a.n(r,s)}n=A.f([],t.n)
for(q=r.length,p=0;p<r.length;r.length===q||(0,A.y)(r),++p){s=r[p]
if(!(s>=0&&s<a.length))return A.a(a,s)
n.push(a[s])}B.a.a9(n,new A.fz())
return n},
iM(a){var s,r,q,p=A.a4(a,t.i)
B.a.a9(p,new A.ff())
s=p.length
if(B.c.bd(s,2)===1){r=B.c.a1(s-1,2)
if(!(r>=0&&r<s))return A.a(p,r)
r=p[r]
p=r}else{r=s/2|0
q=r-1
if(!(q>=0&&q<s))return A.a(p,q)
q=p[q]
if(!(r<s))return A.a(p,r)
r=(q+p[r])/2
p=r}return p},
dp(a){var s,r,q,p,o,n,m,l,k,j={},i=A.f([],t.n)
for(s=1;s<a.length;++s){r=a[s]-a[s-1]
if(r>3)B.a.n(i,r)}q=i.length
if(q<2)return null
p=t.S
o=A.aq(p,p)
for(n=0;n<i.length;i.length===q||(0,A.y)(i),++n){r=i[n]
m=Math.floor(r)
l=B.b.E(r-m>=0.5?m+1:m)
p=o.i(0,l)
o.p(0,l,(p==null?0:p)+1)}j.a=0
j.b=-1
o.P(0,new A.f1(j))
q=t.eq
k=A.a4(new A.p(i,t.db.a(new A.f2(j)),q),q.h("e.E"))
return A.iM(k)},
iX(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=a.length
if(f===0)return a
s=new A.fw()
if(0>=f)return A.a(a,0)
r=A.f([a[0]],t.n)
for(f=6.5*b,q=1;q<a.length;++q){p=a[q]
o=r.length
n=o-1
if(!(n>=0))return A.a(r,n)
m=r[n]
l=(p-m)/b
if(l<0.6)continue
if(s.$1(l)){B.a.n(r,p)
continue}if(l<=1.5)continue
j=q+1
for(;;){o=a.length
if(!(j<o&&a[j]-m<=f)){k=!1
break}if(!(j<o))return A.a(a,j)
i=(a[j]-m)/b
h=Math.floor(i)
g=B.b.E(i-h>=0.5?h+1:h)
if(g>=1&&Math.abs(i-g)<0.15*g){k=!0
break}++j}if(!k)B.a.n(r,p)}return r},
kZ(b6,b7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5=A.f([],t.n)
for(s=0.85*b7,r=1.15*b7,q=0.002*b7,p=6.5*b7,o=0,n=1;m=b6.length,n<=m;++n){l={}
if(n<m&&b6[n]-b6[n-1]<=p)continue
k=B.a.aM(b6,o,n)
if(k.length<6){B.a.ac(b5,k)
o=n
continue}j=new A.f7(k)
i=k[0]
l.a=b7
for(h=0,g=0;g<Math.min(4,k.length);++g)for(f=s;f<=r;f+=q){if(!(g<k.length))return A.a(k,g)
m=j.$2(k[g],f)
e=A.x(m)
d=new A.p(m,e.h("i(1)").a(new A.f4()),e.h("p<1>")).gk(0)
if(d>h){if(!(g<k.length))return A.a(k,g)
i=k[g]
l.a=f
h=d}}c=j.$2(i,l.a)
for(m=J.B(c),b=0,a=0,a0=0,a1=0,a2=0,a3=0;a3<k.length;++a3){if(!m.i(c,a3))continue
if(!(a3<k.length))return A.a(k,a3)
e=(k[a3]-i)/l.a
a4=Math.floor(e)
a5=B.b.E(e-a4>=0.5?a4+1:a4);++b
a+=a5
if(!(a3<k.length))return A.a(k,a3)
a6=k[a3]
a0+=a6
a1+=a5*a5
a2+=a5*a6}a7=b*a1-a*a
if(b>=3&&Math.abs(a7)>1e-9){a8=(b*a2-a*a0)/a7
a9=j.$2((a0-a8*a)/b,a8)
m=A.x(a9)
e=m.h("i(1)")
m=m.h("p<1>")
if(new A.p(a9,e.a(new A.f5()),m).gk(0)>=h){l.a=a8
h=new A.p(a9,e.a(new A.f6()),m).gk(0)
c=a9}}if(h<0.85*((B.a.ga4(k)-B.a.gM(k))/l.a+1))B.a.ac(b5,k)
else{b0=new A.f8(l)
for(m=J.B(c),a3=0;a3<k.length;++a3){if(m.i(c,a3)){if(!(a3<k.length))return A.a(k,a3)
B.a.n(b5,k[a3])
continue}b1=a3-1
b2=a3+1
for(;;){if(!(b1>=0&&!m.i(c,b1)))break;--b1}for(;;){if(!(b2<k.length&&!m.i(c,b2)))break;++b2}if(b1>=0){e=k.length
if(!(a3<e))return A.a(k,a3)
a6=k[a3]
if(!(b1>=0&&b1<e))return A.a(k,b1)
b3=b0.$1(a6-k[b1])}else b3=!0
e=k.length
if(b2<e){if(!(b2<e))return A.a(k,b2)
a6=k[b2]
if(!(a3<e))return A.a(k,a3)
b4=b0.$1(a6-k[a3])}else b4=!0
if(b3&&b4){if(!(a3<k.length))return A.a(k,a3)
B.a.n(b5,k[a3])}}}o=n}return b5},
iE(a){var s,r,q,p
if(a.length===0)return 0
s=A.f([],t.n)
for(r=a.length,q=0;q<a.length;a.length===r||(0,A.y)(a),++q){p=a[q]
if(1>=p.length)return A.a(p,1)
s.push(p[1]-p[0])}return new A.p(s,t.db.a(new A.f3(A.iM(s))),t.eq).gk(0)/s.length},
ix(a,b){var s,r,q,p,o,n,m,l,k,j=A.f([],t.r)
for(s=t.n,r=1;r<a.length;++r){q=a[r-1]
p=a[r]-q
o=p/b
n=Math.floor(o)
m=B.b.E(o-n>=0.5?n+1:n)
if(m>=1&&Math.abs(o-m)<0.25*m&&m<=6)for(l=0;l<m;l=k){k=l+1
B.a.n(j,A.f([q+l*p/m,q+k*p/m],s))}}return j},
lw(a,b){var s,r,q,p,o,n=A.f([],t.gL)
if(0>=a.length)return A.a(a,0)
s=a[0]
for(r=t.Y,q=s,p=1;p<a.length;++p,q=o){o=a[p]
if(o-q>b){B.a.n(n,A.f([s,q],r))
s=o}}B.a.n(n,A.f([s,q],r))
return n},
kX(a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0={},a1=a2.length
if(a1===0)return a2
a0.a=1/0
for(s=-1/0,r=0;r<a2.length;a2.length===a1||(0,A.y)(a2),++r)for(q=a2[r].c,p=q.length,o=0;o<q.length;q.length===p||(0,A.y)(q),++o){n=q[o]
m=J.B(n)
a0.a=Math.min(a0.a,m.i(n,0))
s=Math.max(s,m.i(n,1))}l=A.ad((s-a0.a)/a3)+2
k=a2.length
j=new A.eX(a0,l,a3)
i=new Uint8Array(l*k)
for(h=0;h<a2.length;++h)for(a1=a2[h].c,q=a1.length,p=h*l,r=0;r<a1.length;a1.length===q||(0,A.y)(a1),++r){n=a1[r]
m=J.B(n)
g=j.$1(m.i(n,0))
if(typeof g!=="number")return A.ap(g)
m=j.$1(m.i(n,1))
if(typeof m!=="number")return A.ap(m)
B.h.D(i,p+g,p+m+1,1)}f=A.eS(i,l,k,!1)
e=f.a
a1=A.jW(t.S)
for(q=f.b,p=q.length,r=0;r<q.length;q.length===p||(0,A.y)(q),++r){d=q[r]
if(Math.max(d.c,d.d)>=a4)a1.n(0,d.e)}c=A.f([],t.W)
for(h=0;h<a2.length;++h){b=a2[h]
q=b.c
p=A.x(q)
m=p.h("p<1>")
a=A.a4(new A.p(q,p.h("i(1)").a(new A.eW(a1,e,h,l,j)),m),m.h("e.E"))
if(a.length!==0)B.a.n(c,new A.V(b.a,b.b,a))}return c},
kJ(a,b,c,d){var s,r,q,p,o,n,m,l,k=a.length
if(k<3)return
s=d.c
r=new A.ey(new A.ew(s),new A.ev(s,d.f,d.b,d.e,d.a,d.w,d.d,d.r),b,c,new A.ex())
q=a[k-1]
p=a[0]
if(1>=q.length)return A.a(q,1)
k=q[1]
o=b/3
n=2*b/3
m=1.3*b
l=1.6*b
if(r.$5(q,k+o,k+n,k+m,k+l)){if(1>=q.length)return A.a(q,1)
k=q[1]
B.a.n(a,A.f([k,k+b],t.n))}if(0>=p.length)return A.a(p,0)
k=p[0]
if(r.$5(p,k-n,k-o,k-l,k-m)){if(0>=p.length)return A.a(p,0)
k=p[0]
B.a.bT(a,0,A.f([k-b,k],t.n))}},
l3(a,b,c,a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=2*a0,e=b.c-f,d=b.d-f
if(e<=f||d<=f)return!0
f=e*d
s=new Uint8Array(f)
for(r=a.length,q=b.e,p=b.b+a0,o=b.a,n=!1,m=0;m<d;++m){l=(p+m)*c+o+a0
k=m*e
for(j=0;j<e;++j){i=l+j
if(!(i>=0&&i<r))return A.a(a,i)
if(a[i]===q){i=k+j
if(!(i>=0&&i<f))return A.a(s,i)
s[i]=1
n=!0}}}if(!n)return!0
for(f=A.eS(s,e,d,!0).b,r=f.length,q=e-a0,p=d-a0,h=0;h<r;++h){g=f[h]
o=g.a
if(o<a0){i=g.b
o=i<a0&&o+g.c>q&&i+g.d>p}else o=!1
if(o)return!1}return!0},
iW(a2,a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=A.eS(a2,a3,a4,!0),c=d.b,b=2*a5,a=A.x(c),a0=a.h("p<1>"),a1=A.a4(new A.p(c,a.h("i(1)").a(new A.fv(a3,a4,d,b)),a0),a0.h("e.E"))
a=a1.length
if(a!==0){for(a0=a2.$flags|0,s=0;s<a;++s){r=a1[s]
for(q=r.b,p=q+r.d,o=r.a,n=o+r.c,m=q+b,l=p-b,k=o+b,j=n-b;q<p;++q)for(i=q>=m,h=q<l,g=q*a3,f=o;f<n;++f)if(!i||!h||f<k||f>=j){e=g+f
a0&2&&A.J(a2)
if(!(e>=0&&e<a2.length))return A.a(a2,e)
a2[e]=0}}c=A.eS(a2,a3,a4,!0).b}return c},
iS(a,b,c,d,e,f){var s,r,q,p,o,n,m=new Float64Array(f)
for(s=a.length,r=0;r<f;++r){q=(d+r)*b+c
for(p=0,o=0;o<e;++o){n=q+o
if(!(n>=0&&n<s))return A.a(a,n)
p+=a[n]}if(!(r<f))return A.a(m,r)
m[r]=p}return m},
iz(a,b,c,d,e,f){var s,r,q,p,o,n,m=new Float64Array(e)
for(s=a.length,r=0;r<f;++r){q=(d+r)*b+c
for(p=0;p<e;++p){o=m[p]
n=q+p
if(!(n>=0&&n<s))return A.a(a,n)
n=a[n]
if(!(p<e))return A.a(m,p)
m[p]=o+n}}return m},
kU(c3,c4,c5,c6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1=c6.a,b2=c6.w,b3=c4?c6.d:c6.c,b4=c4?c6.e:c6.f,b5=c4?c5.d:c5.c,b6=c4?c5.c:c5.d,b7=c4?b2:1,b8=c4?1:b2,b9=c4?b2:c6.x,c0=Math.max(3,A.ad(c6.y)+1),c1=new Int32Array(256),c2=new Int32Array(256)
for(s=b1.length,r=c0*b8,q=b4.length,p=3*b8,o=b3.length,n=c5.a,m=c5.b,l=b9-c0,k=m*b2,j=1,i=0,h=-2;h<=2;++h){g={}
f=Math.floor(c3)
e=B.b.E(c3-f>=0.5?f+1:f)+h
if(e<0||e>=b6)continue
d=(c4?n:m)+e
if(d<c0||d>=l)continue
c=c4?k+d:d*b2+n
B.f.D(c1,0,256,0)
B.f.D(c2,0,256,0)
g.a=0
for(b=0;b<b5;++b){a=c+b*b7
if(!(a>=0&&a<o))return A.a(b3,a)
if(b3[a]===0)continue;++g.a
if(!(a<s))return A.a(b1,a)
a0=b1[a]
if(!(a0<256))return A.a(c1,a0)
a1=c1[a0]
if(!(a0<256))return A.a(c1,a0)
c1[a0]=a1+1
a1=a-p
if(!(a1>=0&&a1<s))return A.a(b1,a1)
a2=b1[a1]
a1=a+p
if(!(a1>=0&&a1<s))return A.a(b1,a1)
a3=b1[a1]
a0=a2>a3?a2:a3
if(!(a0<256))return A.a(c2,a0)
a1=c2[a0]
if(!(a0<256))return A.a(c2,a0)
c2[a0]=a1+1}if(g.a<4)continue
a4=new A.eT(g)
a5=a4.$1(c1)
a0=a4.$1(c2)-a5
if(a0<12)continue
a6=a5+0.75*a0
for(a7=0,a8=0,a9=0,b0=!1,b=0;b<=b5;++b){a=c+b*b7
if(b<b5){if(!(a>=0&&a<s))return A.a(b1,a)
a0=b1[a]<=a6}else a0=!1
if(a0){++a9
a0=a-r
if(!(a0>=0&&a0<q))return A.a(b4,a0)
if(b4[a0]===0){a0=a+r
if(!(a0>=0&&a0<q))return A.a(b4,a0)
a0=b4[a0]!==0}else a0=!0
if(a0)b0=!0
continue}if(a9>=3){a7+=a9
if(b0)a8+=a9}a9=0
b0=!1}if(a7>i){j=a8/a7
i=a7}}return j},
iZ(a0,a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
if(a4.y<2)return new A.U(a0,a1)
s=A.f([],t.b)
for(r=a0.length,q=0;q<a0.length;a0.length===r||(0,A.y)(a0),++q)s.push(A.kU(a0[q],a2,a3,a4)<0.5)
r=A.f([],t.n)
for(p=0;o=a0.length,p<o;++p){if(!(p<s.length))return A.a(s,p)
if(!s[p])r.push(a0[p])}n=r.length
if(n===o||n<4)return new A.U(a0,a1)
m=A.dp(r)
if(m==null||m<1.6*a1||m>2.4*a1)return new A.U(a0,a1)
for(l=0,p=1;o=r.length,p<o;++p){k=(r[p]-r[p-1])/m
j=Math.floor(k)
i=B.b.E(k-j>=0.5?j+1:j)
if(i>=1&&Math.abs(k-i)<0.15)++l}if(l<0.7*(o-1))return new A.U(a0,a1)
for(n=a0.length,h=0.25*m,g=s.length,f=0.2*m,e=0,d=0,k=0,p=0;p<n;++p){if(!(p<g))return A.a(s,p)
if(!s[p])continue;++e
for(;;){if(k<o){if(!(k>=0))return A.a(r,k)
c=r[k]<a0[p]}else c=!1
if(!c)break;++k}if(k===0||k===o)continue
c=k-1
if(!(c>=0&&c<o))return A.a(r,c)
b=r[c]
if(!(k>=0&&k<o))return A.a(r,k)
a=r[k]
if(Math.abs(a-b-m)<=h&&Math.abs(a0[p]-(b+a)/2)<=f)++d}if(d<0.8*e)return new A.U(a0,a1)
return new A.U(r,m)},
it(h3,h4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,e0,e1,e2,e3,e4,e5,e6,e7,e8,e9,f0,f1,f2,f3,f4,f5,f6,f7,f8,f9,g0,g1=null,g2={},g3=h4.c,g4=h4.d,g5=h4.b,g6=h4.r,g7=h4.w,g8=h4.y,g9=h3.a,h0=h3.b,h1=h3.c,h2=h3.d
if(h1<40||h2<40)return g1
s=3*h4.z
r=A.iP(A.iS(h4.e,g7,g9,h0,h1,h2),s)
q=A.iP(A.iz(h4.f,g7,g9,h0,h1,h2),s)
if(r.length<4||q.length<3)return g1
p=A.dp(r)
o=A.dp(q)
if(p==null||o==null||p<4)return g1
g2.a=null
n=A.iZ(q,o,!0,h3,h4)
m=n.a
l=g2.a=n.b
k=A.iZ(r,p,!1,h3,h4).b
s=l/g8
j=h4.as
i=!1
if(s>=j)if(s<=40){s=k/g8
if(s>=j)if(s<=40){s=l/k
if(s>=(k!==p?0.4:0.5))s=s<=(l!==o?2.5:2)
else s=i}else s=i
else s=i}else s=i
else s=i
if(!s)return g1
h=A.ba(g3,g7,g9,h0,h1,h2,Math.max(4,B.b.A(0.6*l)),!0)
g=A.ba(g4,g7,g9,h0,h1,h2,Math.max(4,B.b.A(0.6*k)),!1)
f=A.iQ(A.iS(h,h1,0,0,h1,h2),1.5*l)
e=f.a
d=f.b
if(e.length<4)return g1
c=A.dp(e)
if(c==null)c=k
if(c<0.75*k){e=A.hF(e,d,k)
p=A.dp(e)
k=p==null?k:p}else k=c
b=new A.eL(k)
s=b.$1(e)
if(typeof s!=="number")return s.bc()
a=s<0.35
if(a){a0=A.hF(e,d,k)
s=b.$1(a0)
if(typeof s!=="number")return s.am()
if(!(s>=0.8))return g1
e=a0}s=h4.at
if(s>0){for(j=m.length,a1=0,a2=1;a2<j;++a2)if(Math.abs((m[a2]-m[a2-1])/l-1)<0.15)++a1
if(a1/(j-1)<s)return g1}a3=A.ix(A.iX(e,k),k)
a4=A.ix(A.iX(A.kZ(e,k),k),k)
a5=A.iE(a4)>A.iE(a3)?a4:a3
A.kJ(a5,k,g2.a,new A.e3(g9,h0,h1,h2,g7,h4.x,g,g6))
a6=A.f([],t.W)
a7=new Uint8Array(h1)
a8=new Uint8Array(h1)
a9=new Uint8Array(h1)
b0=new A.eJ(h1,h2,h)
for(s=a5.length,j=t.n,i=t.r,b1=t.Y,b2=g.length,b3=g6.length,b4=h2-1,b5=0;b5<a5.length;a5.length===s||(0,A.y)(a5),++b5){b6=a5[b5]
b7=b6.length
if(0>=b7)return A.a(b6,0)
b8=b6[0]
if(1>=b7)return A.a(b6,1)
b9=b6[1]
b7=0.25*(b9-b8)
c0=B.b.A(b8+b7)
c1=Math.min(b4,B.b.A(b9-b7))
B.h.D(a7,0,h1,0)
for(c2=Math.max(0,c0);c2<=c1;++c2){c3=c2*h1
c4=(h0+c2)*g7+g9
for(a2=0;a2<h1;++a2){b7=c3+a2
if(!(b7>=0&&b7<b2))return A.a(g,b7)
if(g[b7]===0){b7=c4+a2
if(!(b7>=0&&b7<b3))return A.a(g6,b7)
b7=g6[b7]!==0}else b7=!0
if(b7)a7[a2]=1}}b0.$2(b8,a8)
b0.$2(b9,a9)
c5=A.f([],b1)
for(a2=0;a2<h1;++a2){if(a7[a2]===0)b7=a8[a2]!==0&&a9[a2]!==0
else b7=!0
if(b7)B.a.n(c5,a2)}if(c5.length<2)continue
c6=new A.eI(g9,g7,Math.max(0,B.b.A(b8)+3),Math.min(h2,B.b.H(b9)-3),h0)
c7=new A.eE(g2,c6,g4,g5)
c8=new A.eN(b9,b8,h0,h4,g9,g7,g4,g5)
c9=new A.eB(b8,b9,h2,h0,g7,g9,h1,g3,g4)
d0=A.lw(c5,1.5*g2.a)
d1=B.a.gM(d0)
d2=B.a.ga4(d0)
if(0>=d1.length)return A.a(d1,0)
b7=d1[0]
if(!(b7>=0&&b7<h1))return A.a(a7,b7)
d3=!1
if(a7[b7]===0)if(!c7.$2(b7,-1)){if(0>=d1.length)return A.a(d1,0)
b7=c8.$1(d1[0])}else b7=d3
else b7=d3
if(b7){b7=d1.length
if(0>=b7)return A.a(d1,0)
a2=d1[0]
if(1>=b7)return A.a(d1,1)
d4=a2
for(;;){if(d4<d1[1]){if(!(d4>=0&&d4<h1))return A.a(a7,d4)
b7=a7[d4]===0}else b7=!1
if(!b7)break;++d4}if(c9.$2(a2,d4))B.a.p(d1,0,d4)}if(1>=d2.length)return A.a(d2,1)
b7=d2[1]
if(!(b7>=0&&b7<h1))return A.a(a7,b7)
d3=!1
if(a7[b7]===0)if(!c7.$2(b7,1)){if(1>=d2.length)return A.a(d2,1)
b7=c8.$1(d2[1])}else b7=d3
else b7=d3
if(b7){if(1>=d2.length)return A.a(d2,1)
a2=d2[1]
d4=a2
for(;;){if(d4>d2[0]){if(!(d4>=0&&d4<h1))return A.a(a7,d4)
b7=a7[d4]===0}else b7=!1
if(!b7)break;--d4}if(c9.$2(d4,a2))B.a.p(d2,1,d4)}b7=A.x(d0)
d3=b7.h("p<1>")
d5=A.a4(new A.p(d0,b7.h("i(1)").a(new A.eF(g2)),d3),d3.h("e.E"))
b7=d5.length
if(b7===0)continue
d6=new A.ez(h2,g3,h0,g7,g9)
d7=new A.eA(g2,h1,h2,b9,b8,g5,h0,g7,g9,d6)
d8=new A.eM(g2,h1,c6,g4,g5,c8,d6,b8,b9)
if(0>=b7)return A.a(d5,0)
d9=d7.$2(J.aL(d5[0],0),-1)
if(d9==null){if(0>=d5.length)return A.a(d5,0)
d9=d8.$2(J.aL(d5[0],0),-1)}b7=d5.length
d3=b7-1
if(!(d3>=0))return A.a(d5,d3)
e0=d7.$2(J.aL(d5[d3],1),1)
if(e0==null){b7=d5.length
d3=b7-1
if(!(d3>=0))return A.a(d5,d3)
e0=d8.$2(J.aL(d5[d3],1),1)}if(d9!=null){if(0>=d5.length)return A.a(d5,0)
J.dv(d5[0],0,d9)}if(e0!=null){b7=d5.length
d3=b7-1
if(!(d3>=0))return A.a(d5,d3)
J.dv(d5[d3],1,e0)}b7=A.f([],i)
for(d3=d5.length,e1=0;e1<d5.length;d5.length===d3||(0,A.y)(d5),++e1){e2=d5[e1]
e3=J.B(e2)
b7.push(A.f([(g9+e3.i(e2,0))/g8,(g9+e3.i(e2,1))/g8],j))}B.a.n(a6,new A.V((h0+b8)/g8,(h0+b9)/g8,b7))}s=h4.Q
a6=A.kX(a6,g2.a/g8,s)
b1=a6.length
if(b1===0)return g1
e4=g2.a/g8
for(b2=6*e4,b3=t.i,b5=0;b5<a6.length;a6.length===b1||(0,A.y)(a6),++b5){e0=a6[b5]
b4=e0.c
if(0>=b4.length)return A.a(b4,0)
b4=A.a4(b4[0],b3)
e5=A.f([b4],i)
for(b4=e0.c,b7=A.x(b4),d3=b7.h("b2<1>"),e3=new A.b2(b4,1,g1,d3),e3.bh(b4,1,g1,b7.c),e3=new A.ar(e3,e3.gk(0),d3.h("ar<Z.E>")),d3=d3.h("Z.E");e3.l();){b4=e3.d
if(b4==null)b4=d3.a(b4)
b7=J.B(b4)
b8=b7.i(b4,0)
b9=b7.i(b4,1)
b4=e5.length
b7=b4-1
if(!(b7>=0))return A.a(e5,b7)
if(b8-J.aL(e5[b7],1)<=b2){b4=e5.length
b7=b4-1
if(!(b7>=0))return A.a(e5,b7)
J.dv(e5[b7],1,b9)}else B.a.n(e5,A.f([b8,b9],j))}e0.saL(e5)}e6=A.iQ(A.iz(g,h1,0,0,h1,h2),1.5*k)
b1=A.f([],j)
for(b2=A.hF(e6.a,e6.b,g2.a),b3=b2.length,b5=0;b5<b2.length;b2.length===b3||(0,A.y)(b2),++b5){b4=(g9+b2[b5])/g8*100
e7=Math.floor(b4)
b1.push(B.b.E(b4-e7>=0.5?e7+1:e7)/100)}if(b1.length>=3){e8=new A.eO(new A.eK(g8,g9,h0,h2,h1,g5,g7),e4,b1)
for(b2=a6.length,b3=t.fO,b4=t.bq,b7=b4.h("e.E"),b5=0;b5<a6.length;a6.length===b2||(0,A.y)(a6),++b5){e0=a6[b5]
d3=A.f([],i)
for(e3=e0.c,e9=e3.length,e1=0;e1<e3.length;e3.length===e9||(0,A.y)(e3),++e1){f0=e3[e1]
f1=J.B(f0)
d3.push(A.f([e8.$2(f1.i(f0,0),e0),e8.$2(f1.i(f0,1),e0)],j))}d3=A.a4(new A.p(d3,b3.a(new A.eG(e4)),b4),b7)
e0.saL(d3)}i=A.x(a6)
b2=i.h("p<1>")
a6=A.a4(new A.p(a6,i.h("i(1)").a(new A.eH()),b2),b2.h("e.E"))
if(a6.length===0)return g1}f2=new A.eC(b1,e4)
for(i=a6.length,b5=0;b5<a6.length;a6.length===i||(0,A.y)(a6),++b5){e0=a6[b5]
for(b2=e0.c,b3=b2.length,f3=0,f4=-1/0,e1=0;e1<b2.length;b2.length===b3||(0,A.y)(b2),++e1){f0=b2[e1]
b4=f2.$1(f0)
if(typeof b4!=="number")return A.ap(b4)
f3+=b4
b4=J.B(f0)
f4=Math.max(f4,b4.i(f0,1)-b4.i(f0,0))}e0.d=f3
b2=f4/e4
e7=Math.floor(b2)
e0.e=B.b.E(b2-e7>=0.5?e7+1:e7)}for(;;){if(!(a6.length>2&&a6[0].d<0.3*a6[1].d))break
B.a.c_(a6,0)}for(;;){f5=a6.length
if(!(f5>2&&a6[f5-1].d<0.3*a6[f5-2].d))break
if(0>=f5)return A.a(a6,-1)
a6.pop()}for(f6=f5,b5=0;b5<f5;++b5)f6=Math.max(f6,a6[b5].e)
if(f6<s)return g1
if(b1.length>=3){for(f7=0,a2=1;s=b1.length,a2<s;++a2){f8=(b1[a2]-b1[a2-1])/e4
e7=Math.floor(f8)
f9=B.b.E(f8-e7>=0.5?e7+1:e7)
if(f9>=1&&Math.abs(f8-f9)<0.15)++f7}if(f7<0.5*(s-1))return g1}else if(f5<2*s)return g1
s=A.f([e4,k/g8],j)
g0=new A.r(0,s,a6,b1.length>=3?b1:g1)
if(a){s=$.hM()
s.$ti.h("1?").a(!0)
s.a.set(g0,!0)}return g0},
iY(a,b){var s,r,q,p,o,n,m=new Uint8Array(a)
for(s=0;s<5;++s){r=b[s]
for(q=r.length,p=0;p<a;++p){o=m[p]
if(!(p<q))return A.a(r,p)
n=r[p]
if(!(p<a))return A.a(m,p)
m[p]=o|n}}return m},
lN(a,b,c,d,e,f){var s,r,q,p=d>=2?Math.max(3,B.b.H(1.5*d)):0,o=A.iA(a,b,c,d,10,e,f,p)
if(p===0)return A.f([o],t.U)
s=B.a.O(o,new A.fJ())
if(o.length!==0&&!s)return A.f([o],t.U)
r=A.iA(a,b,c,d,10,e,f,0)
q=t.U
return o.length===0?A.f([r],q):A.f([o,r],q)},
iA(a5,a6,a7,a8,a9,b0,b1,b2){var s,r,q,p,o,n,m,l,k,j,i,h,g=A.lm(a5,a6,a7),f=g[0],e=g[1],d=Math.max(8,A.ad(Math.min(a6,a7)/300)),c=b2>0,b=c?A.iy(f,a6,a7,b2,!0):f,a=d*4,a0=A.ba(b,a6,0,0,a6,a7,a,!0),a1=A.ba(c?A.iy(e,a6,a7,b2,!1):e,a6,0,0,a6,a7,a,!1),a2=a6*a7,a3=new Uint8Array(a2),a4=new Uint8Array(a2)
for(c=a5.length,s=0;s<a2;++s){if(!(s<c))return A.a(a5,s)
r=a5[s]
b=r<235?1:0
if(!(s<a2))return A.a(a3,s)
a3[s]=b
b=r<200?1:0
if(!(s<a2))return A.a(a4,s)
a4[s]=b}q=A.lo(a3,a6,a7,d)
p=A.ba(a4,a6,0,0,a6,a7,a,!0)
o=A.ba(a4,a6,0,0,a6,a7,a,!1)
n=new A.e2(a5,o,f,e,a0,a1,q,a6,a7,a8,d,a9,b0,b1)
c=t.h
m=A.iB(A.iY(a2,A.f([a0,a1,q,p,o],c)),a6,a7,2)
b=t.f
a=A.f([],b)
for(l=A.iW(m,a6,a7,d),k=l.length,j=0;j<l.length;l.length===k||(0,A.y)(l),++j){i=A.it(l[j],n)
if(i!=null)a.push(i)}if(a.length===0)return A.f([],b)
l=t.L
h=A.a4(new A.p(a,t.f9.a(new A.eU()),l),l.h("e.E"))
if(h.length!==0)a=h
a=B.a.bY(a,new A.eV()).b
l=a.length
if(0>=l)return A.a(a,0)
k=a[0]
if(1>=l)return A.a(a,1)
a=a[1]
m=A.iB(A.iY(a2,A.f([A.ba(f,a6,0,0,a6,a7,Math.max(4,B.b.A(0.6*(k*a8))),!0),A.ba(e,a6,0,0,a6,a7,Math.max(4,B.b.A(0.6*(a*a8))),!1),q,p,o],c)),a6,a7,2)
b=A.f([],b)
for(c=A.iW(m,a6,a7,d),a=c.length,j=0;j<c.length;c.length===a||(0,A.y)(c),++j){l=A.it(c[j],n)
if(l!=null)b.push(l)}return A.kY(b)},
kY(a){var s,r,q,p,o=new A.f_(),n=new A.eZ(),m=A.f([],t.f)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.y)(a),++r){q=a[r]
p=o.$1(q)
if(typeof p!=="number")return p.am()
if(p>=4||!B.a.O(a,new A.eY(q,o,n)))m.push(q)}return m},
lO(a,b){var s,r,q,p,o,n,m,l=a.c,k=new A.fN(b),j=A.f([],t.b)
for(s=l.length,r=0;r<l.length;l.length===s||(0,A.y)(l),++r)j.push(k.$1(l[r]))
q=new A.p(j,t.cZ.a(new A.fM()),t.gc).gk(0)
if(q===0)return a
p=l.length
if(q>=0.25*p)return null
s=j.length
o=0
for(;;){if(o<p){if(!(o<s))return A.a(j,o)
n=j[o]}else n=!1
if(!n)break;++o}m=p
for(;;){if(m>o){n=m-1
if(!(n<s))return A.a(j,n)
n=j[n]}else n=!1
if(!n)break;--m}if(o===0&&m===p)return a
a.sb7(B.a.aM(l,o,m))
return a.c.length===0?null:a},
m6(a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0={},a1=a4.c,a2=a1.length,a3=a4.b
if(0>=a3.length)return A.a(a3,0)
s=a3[0]
for(r=1/0,q=-1/0,p=0;a3=a1.length,p<a3;a1.length===a2||(0,A.y)(a1),++p){o=a1[p]
a3=o.c
if(0>=a3.length)return A.a(a3,0)
r=Math.min(r,J.aL(a3[0],0))
a3=o.c
n=a3.length
m=n-1
if(!(m>=0))return A.a(a3,m)
q=Math.max(q,J.aL(a3[m],1))}if(0>=a3)return A.a(a1,0)
l=a1[0].a
n=a2-1
if(!(n>=0&&n<a3))return A.a(a1,n)
k=a1[n].b
n=t.S
j=A.aq(n,n)
for(a3=J.ae(a5),n=4*s,m=r-n,i=r+s,h=q-s,n=q+n;a3.l();){g=a3.gm()
f=$.jq().bQ(B.e.ak(g.a))
if(f==null)continue
e=g.b
d=g.c
if(d<l||d>k)continue
if(!(e>=m&&e<=i))c=e>=h&&e<=n
else c=!0
if(!c)continue
b=B.a.bS(a1,new A.h1(d))
if(b<0)continue
g=f.b
if(1>=g.length)return A.a(g,1)
g=g[1]
g.toString
a=A.j6(g)-(a2-b)
g=j.i(0,a)
j.p(0,a,(g==null?0:g)+1)}a0.a=a0.b=a0.c=0
j.P(0,new A.h2(a0))
a3=a0.b
if(a3<2||a3/a0.a<0.6)a0.c=0
a3=a0.c
if(a3<-1)a3=a0.b=a0.c=0
for(b=0;b<a2;++b){if(!(b<a1.length))return A.a(a1,b)
a1[b].f=a2-b+a3}a3=A.x(a1)
n=a3.h("p<1>")
a3=A.a4(new A.p(a1,a3.h("i(1)").a(new A.h3()),n),n.h("e.E"))
a4.sb7(a3)
a3=a0.b
n=a3>=2&&a3/a0.a>=0.6
a4.d=n
a4.f=n?a3:0
a4.r=a0.a
return a4},
b4:function b4(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
e1:function e1(a,b){this.a=a
this.b=b},
fx:function fx(a){this.a=a},
fy:function fy(a,b,c){this.a=a
this.b=b
this.c=c},
fz:function fz(){},
ff:function ff(){},
f1:function f1(a){this.a=a},
f2:function f2(a){this.a=a},
fw:function fw(){},
f7:function f7(a){this.a=a},
f4:function f4(){},
f5:function f5(){},
f6:function f6(){},
f8:function f8(a){this.a=a},
f3:function f3(a){this.a=a},
eX:function eX(a,b,c){this.a=a
this.b=b
this.c=c},
eW:function eW(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
e3:function e3(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
ev:function ev(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
ew:function ew(a){this.a=a},
ex:function ex(){},
ey:function ey(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
fv:function fv(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
e2:function e2(a,b,c,d,e,f,g,h,i,j,k,l,m,n){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n},
eT:function eT(a){this.a=a},
eL:function eL(a){this.a=a},
eJ:function eJ(a,b,c){this.a=a
this.b=b
this.c=c},
eI:function eI(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
eE:function eE(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
eN:function eN(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
eB:function eB(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
eF:function eF(a){this.a=a},
ez:function ez(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
eA:function eA(a,b,c,d,e,f,g,h,i,j){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j},
eM:function eM(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
eK:function eK(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
eO:function eO(a,b,c){this.a=a
this.b=b
this.c=c},
eG:function eG(a){this.a=a},
eH:function eH(){},
eC:function eC(a,b){this.a=a
this.b=b},
eD:function eD(a,b,c){this.a=a
this.b=b
this.c=c},
fJ:function fJ(){},
eU:function eU(){},
eV:function eV(){},
f_:function f_(){},
f0:function f0(){},
eZ:function eZ(){},
eY:function eY(a,b,c){this.a=a
this.b=b
this.c=c},
fN:function fN(a){this.a=a},
fO:function fO(a){this.a=a},
fP:function fP(){},
fM:function fM(){},
h1:function h1(a){this.a=a},
h2:function h2(a){this.a=a},
h3:function h3(){},
hV(a){var s,r,q,p,o,n,m=a.i(0,"values")
if(m==null)m=B.am
s=a.i(0,"script")
if(s==null)s=""
if(!t.G.b(m))throw A.d(B.ag)
if(typeof s!="string")throw A.d(B.af)
if(s.length>2e4)throw A.d(B.ah)
r=A.aq(t.a,t.i)
for(q=A.jK(m),q=new A.aW(q,A.u(q).h("aW<1,2>")).gt(0);q.l();){p=q.d
o=p.b
n=p.a
if(o!==n.c)r.p(0,n,o)}return new A.cI(r,B.e.ak(s).length===0?"":s)},
jK(a){var s,r,q,p=t.a,o=A.hX(B.l,p),n=A.aq(p,t.i)
for(p=a.gU(),p=p.gt(p);p.l();){s=p.gm()
r=s.a
q=o.i(0,r)
if(q==null)throw A.d(A.bi("unknown value "+A.q(r),null))
s=s.b
if(typeof s!="number"||!isFinite(s)||s<q.d||s>q.e)A.by(A.bi(q.b+" must be "+A.q(q.d)+" to "+A.q(q.e),null))
if(q.f&&s!==B.b.c0(s))A.by(A.bi(q.b+" must be a whole number",null))
n.p(0,q,s)}return n},
m:function m(a,b,c,d,e,f){var _=this
_.c=a
_.d=b
_.e=c
_.f=d
_.a=e
_.b=f},
cI:function cI(a,b){this.a=a
this.b=b},
V:function V(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.f=_.e=_.d=0},
r:function r(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=!1
_.e=d
_.r=_.f=0},
d3:function d3(a,b,c){this.a=a
this.b=b
this.c=c},
bW:function bW(a,b,c){this.a=a
this.b=b
this.c=c},
dn(a){return J.jv(a,0,new A.eR(),t.S)},
lW(a){var s=a.a
return A.h5(a,new A.fS(s[7],s[1],s[6],3,0),t.fg)},
bX(a){return new A.b_(a)},
j1(a,b,c){return Math.min(c,Math.min(Math.sqrt(14e6/(a*b)),9000/Math.max(a,b)))},
cx(a,b,c,d,e){return A.lE(a,b,c,d,e)},
lE(a,b,c,d,e){var s=0,r=A.P(t.d4),q,p,o,n,m,l,k,j,i,h
var $async$cx=A.Q(function(f,g){if(f===1)return A.M(g,r)
for(;;)switch(s){case 0:i={}
h=A.f([],t.f)
i.a=i.b=0
i.c=null
p=new A.fE(i,a,b)
o=0
case 3:if(!(o<2)){s=5
break}n=B.k[o]
s=6
return A.F(p.$1(n),$async$cx)
case 6:h=g
if(n<B.a.gM(B.k)){m=J.jA(h,new A.fB())
h=A.a4(m,m.$ti.h("e.E"))}m=J.ao(h)
if(m.gu(h)){s=4
break}s=n===B.a.gM(B.k)&&m.O(h,new A.fC())?7:8
break
case 7:s=9
return A.F(p.$1(5),$async$cx)
case 9:l=g
if(A.dn(l)>A.dn(h))h=l
case 8:s=n===B.a.gM(B.k)&&J.js(h,new A.fD())?10:11
break
case 10:s=12
return A.F(p.$2$smooth(n,!1),$async$cx)
case 12:k=g
if(A.dn(k)>A.dn(h))h=k
case 11:s=5
break
case 4:++o
s=3
break
case 5:for(m=J.ao(h),j=0;j<m.gk(h);++j)m.i(h,j).a=j
q=new A.d3(i.b,i.a,h)
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$cx,r)},
eR:function eR(){},
fS:function fS(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
b_:function b_(a){this.a=a},
fE:function fE(a,b,c){this.a=a
this.b=b
this.c=c},
fF:function fF(){},
fG:function fG(){},
fB:function fB(){},
fC:function fC(){},
fD:function fD(){},
h8(a,b,c,d){var s=0,r=A.P(t.k),q,p
var $async$h8=A.Q(function(e,f){if(e===1)return A.M(f,r)
for(;;)switch(s){case 0:s=3
return A.F(a.T(b),$async$h8)
case 3:p=f
if(p==null){q=null
s=1
break}q=A.ds(p,c,null,d)
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$h8,r)},
h9(a,b){var s=0,r=A.P(t.D),q,p
var $async$h9=A.Q(function(c,d){if(c===1)return A.M(d,r)
for(;;)switch(s){case 0:s=3
return A.F(a.T(b),$async$h9)
case 3:p=d
q=p==null?B.r:A.ha(p)
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$h9,r)},
h5(a,b,c){return A.m7(a,b,c,c)},
m7(a,b,c,d){var s=0,r=A.P(d),q,p
var $async$h5=A.Q(function(e,f){if(e===1)return A.M(f,r)
for(;;)switch(s){case 0:p=A.hw(v.G.document)
p=p==null?null:A.cu(p.hidden)
s=p===!1?3:4
break
case 3:s=5
return A.F(A.jN(B.ad,t.o),$async$h5)
case 5:case 4:q=b.$1(a.a[0])
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$h5,r)},
d2(a){var s=null
return A.k0(a)},
k0(a){var s=0,r=A.P(t.dG),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e
var $async$d2=A.Q(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:f=null
if(a.length===0)throw A.d(A.bX("unreadable"))
s=3
return A.F(A.eu($.j9),$async$d2)
case 3:n=c
m=t.E.a(B.h.gb3(new Uint8Array(A.iC(a))))
l=null
p=5
s=8
return A.F(n.aJ("loadDocumentFromData",A.Y(["data",m,"password",f,"useProgressiveLoading",!0],t.N,t.X),A.f([m],t.dH)),$async$d2)
case 8:l=c
p=2
s=7
break
case 5:p=4
e=o.pop()
n.a2()
j=A.bX("unreadable")
throw A.d(j)
s=7
break
case 4:s=2
break
case 7:i=A.hv(l.errorCode)
if(i!=null){n.a2()
throw A.d(A.bX(i===4?"password":"unreadable"))}j=l
h=A.D(j.docHandle)
g=A.D(j.formHandle)
j=t.c.a(j.pages)
q=new A.d1(n,h,g,J.aM(t.B.b(j)?j:new A.af(j,A.x(j).h("af<1,l>"))))
s=1
break
case 1:return A.N(q,r)
case 2:return A.M(o.at(-1),r)}})
return A.O($async$d2,r)},
kH(a){var s=v.G
s=new A.dm(A.am(new s.Worker(A.an(s.URL.createObjectURL(A.am(new s.Blob(A.f(["const pdfiumWasmUrl="+B.p.b5(a+"pdfium.wasm",null)+";importScripts("+B.p.b5(a+"pdfium_worker.js",null)+");"],t.s),{type:"application/javascript"})))))),A.aq(t.I,t.dn))
s.bj(a)
return s},
eu(a){return A.kI(a)},
kI(a){var s=0,r=A.P(t.e4),q,p=2,o=[],n,m,l,k
var $async$eu=A.Q(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:l=null
p=4
l=A.kH(a)
s=7
return A.F(l.a8("init",A.aq(t.N,t.X)),$async$eu)
case 7:n=l
q=n
s=1
break
p=2
s=6
break
case 4:p=3
k=o.pop()
n=l
if(n!=null)n.a2()
throw A.d(A.bX("pdfium"))
s=6
break
case 3:s=2
break
case 6:case 1:return A.N(q,r)
case 2:return A.M(o.at(-1),r)}})
return A.O($async$eu,r)},
d1:function d1(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dh:function dh(a,b){this.a=a
this.b=b},
dm:function dm(a,b){var _=this
_.a=a
_.b=b
_.c=0
_.d=!1},
es:function es(a){this.a=a},
et:function et(a){this.a=a},
lV(a,b){var s,r,q,p,o,n=new Uint8Array(b)
for(s=a.length,r=0,q=0;r<b;++r,q+=4){p=q+2
if(!(p<s))return A.a(a,p)
p=a[p]
o=q+1
if(!(o<s))return A.a(a,o)
o=a[o]
if(!(q<s))return A.a(a,q)
o=B.c.a1(p*299+o*587+a[q]*114,1000)
if(!(r<b))return A.a(n,r)
n[r]=o}return n},
ds(a,b,c,d){return A.lX(a,b,c,d)},
lX(a4,a5,a6,a7){var s=0,r=A.P(t.k),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3
var $async$ds=A.Q(function(a8,a9){if(a8===1){o.push(a9)
s=p}for(;;)switch(s){case 0:e=a4.b
d=A.A(e.width)
c=A.A(e.height)
b=0
a=0
a0=d
a1=c
a2=A.j1(a0,a1,a5)
e=a2
if(typeof e!=="number"){q=A.ap(e)
s=1
break}n=B.b.A(a0*e)
e=a2
if(typeof e!=="number"){q=A.ap(e)
s=1
break}m=B.b.A(a1*e)
e=n
if(typeof e!=="number"){q=e.bb()
s=1
break}if(!(e<=0)){e=m
if(typeof e!=="number"){q=e.bb()
s=1
break}e=e<=0}else e=!0
if(e){q=null
s=1
break}l=null
p=4
e=b
k=a2
if(typeof e!=="number"){q=e.W()
s=1
break}if(typeof k!=="number"){q=A.ap(k)
s=1
break}k=B.b.a6(e*k)
e=a
j=a2
if(typeof e!=="number"){q=e.W()
s=1
break}if(typeof j!=="number"){q=A.ap(j)
s=1
break}j=B.b.a6(e*j)
e=d
i=a2
if(typeof e!=="number"){q=e.W()
s=1
break}if(typeof i!=="number"){q=A.ap(i)
s=1
break}h=c
g=a2
if(typeof h!=="number"){q=h.W()
s=1
break}if(typeof g!=="number"){q=A.ap(g)
s=1
break}s=7
return A.F(a4.ag(h*g,e*i,m,a7,n,k,j),$async$ds)
case 7:l=a9
p=2
s=6
break
case 4:p=3
a3=o.pop()
q=null
s=1
break
s=6
break
case 3:s=2
break
case 6:if(l==null){q=null
s=1
break}s=8
return A.F(A.fe(a4,l,n,m,a2,b,a),$async$ds)
case 8:q=new A.cj([l,m,b,a,c,d,a2,n])
s=1
break
case 1:return A.N(q,r)
case 2:return A.M(o.at(-1),r)}})
return A.O($async$ds,r)},
fe(a3,a4,a5,a6,a7,a8,a9){var s=0,r=A.P(t.o),q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
var $async$fe=A.Q(function(b0,b1){if(b0===1)return A.M(b1,r)
for(;;)A:switch(s){case 0:s=3
return A.F(A.dr(a3),$async$fe)
case 3:a2=b1
if(a2==null){s=1
break}p=a2.a
o=a2.b
n=a3.b
m=A.A(n.height)*a7/A.A(n.height)
for(n=p.length,l=J.ao(o),k=a8*a7,j=a9*a7,i=0;i<Math.min(n,l.gk(o));++i){if(!(i<n)){q=A.a(p,i)
s=1
break A}if(p.charCodeAt(i)<=32)continue
h=l.i(o,i).a
g=h[0]
f=h[1]
e=h[2]
d=h[3]
c=Math.max(0,B.b.A(g*m-k-1))
b=Math.min(a5,B.b.H(e*m-k+1))
a=Math.max(0,B.b.A(f*m-j-1))
a0=Math.min(a6,B.b.H(d*m-j+1))
for(a1=a;a1<a0;++a1){h=a1*a5
B.h.D(a4,h+c,h+Math.max(c,b),255)}}case 1:return A.N(q,r)}})
return A.O($async$fe,r)},
dr(a){return A.lB(a)},
lB(a){var s=0,r=A.P(t.cY),q,p=2,o=[],n,m,l
var $async$dr=A.Q(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:p=4
s=7
return A.F(a.aj(),$async$dr)
case 7:n=c
q=n
s=1
break
p=2
s=6
break
case 4:p=3
l=o.pop()
q=null
s=1
break
s=6
break
case 3:s=2
break
case 6:case 1:return A.N(q,r)
case 2:return A.M(o.at(-1),r)}})
return A.O($async$dr,r)},
ha(a){return A.mc(a)},
mc(a4){var s=0,r=A.P(t.D),q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3
var $async$ha=A.Q(function(a5,a6){if(a5===1)return A.M(a6,r)
for(;;)A:switch(s){case 0:a2={}
s=3
return A.F(A.dr(a4),$async$ha)
case 3:a3=a6
if(a3==null){q=B.r
s=1
break}p=a3.a
o=a3.b
n=A.f([],t.e)
m=new A.b1("")
a2.a=!1
a2.b=a2.c=a2.d=a2.e=0
l=new A.hb(a2,m,n)
for(k=p.length,j=J.ao(o),i=0,h=0;h<Math.min(k,j.gk(o));++h){if(!(h<k)){q=A.a(p,h)
s=1
break A}g=p.charCodeAt(h)
if(g===13||g===10){l.$0()
continue}f=!0
if(g!==32)if(g!==9)if(g!==160)if(g!==12288)f=g>=8192&&g<=8203||g===0
if(f){if(m.a.length!==0)a2.a=!0
continue}f=j.i(o,h).a
e=f[0]
d=f[1]
c=f[2]
b=f[3]
a=b-d
if(m.a.length!==0){a0=Math.max(i,a)
a1=e-a2.d
if(Math.abs((d+b)/2-(a2.c+a2.b)/2)>0.5*a0||a1>0.6*a0||a1<-0.2*a0)l.$0()}f=m.a
if(f.length===0){a2.e=e
a2.d=c
a2.c=d
a2.b=b
i=a}else{if(a2.a)m.a=f+" "
a2.d=Math.max(a2.d,c)
a2.c=Math.min(a2.c,d)
a2.b=Math.max(a2.b,b)
i=Math.max(i,a)}a2.a=!1
f=A.L(g)
m.a+=f}l.$0()
q=n
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$ha,r)},
hb:function hb(a,b,c){this.a=a
this.b=b
this.c=c},
bZ:function bZ(a){this.a=a},
m4(){var s,r,q,p,o=A.f([],t.J)
for(s=t.N,r=t.K,q=0;q<35;++q){p=B.l[q]
o.push(A.Y(["name",p.b,"initial",p.c,"min",p.d,"max",p.e,"whole",p.f],s,r))}o=A.fX(o)
o.toString
return v.G.coordiDetect={doc:"detect12",values:o,check:A.hA(A.lL()),open:A.f9(new A.h_())}},
kT(a){var s,r,q,p
A.am(a)
s=null
try{s=A.iU(a)}catch(q){p=A.aC(q)
if(p instanceof A.ak){r=p
return A.hz(new A.bZ(r.a))}else throw q}s.toString
return A.hz(null)},
iU(a){var s,r,q,p,o,n,m,l,k,j,i
if(a==null)return B.D
p=A.j4(a)
p.toString
t.cv.a(p)
o=p.i(0,"values")
n=p.i(0,"script")
if(t.G.b(o))for(m=o.gU(),m=m.gt(m),l=t.z,k=t.X,j=t.a;m.l();){s=m.gm()
r=A.hX(B.l,j).i(0,s.a)
if(r==null)throw A.d(A.bi(A.q(s.a)+": \uc5c6\ub294 \uc22b\uc790\uc608\uc694",null))
try{A.hV(A.Y(["values",A.Y([s.a,s.b],l,l)],k,k))}catch(i){if(A.aC(i) instanceof A.ak){q=r.f?"\uc815\uc218":"\uc22b\uc790"
throw A.d(A.bi(r.b+": "+A.q(r.d)+"~"+A.q(r.e)+" \uc0ac\uc774 "+A.q(q)+"\uc5ec\uc57c \ud574\uc694",null))}else throw i}}if(typeof n=="string"&&n.length>2e4)throw A.d(B.ae)
return A.hV(p)},
hz(a){return a==null?null:A.fX(A.Y(["message",a.a,"line",null],t.N,t.X))},
fg(a,b){var s=0,r=A.P(t.m),q,p,o,n,m,l,k
var $async$fg=A.Q(function(c,d){if(c===1)return A.M(d,r)
for(;;)switch(s){case 0:$.j9=b
s=3
return A.F(A.d2(a),$async$fg)
case 3:p=d
o=p.d
n=A.f9(new A.fl(p))
m=A.f9(new A.fm(p))
l=new A.fn(p)
if(typeof l=="function")A.by(A.aN("Attempting to rewrap a JS function.",null))
k=function(e,f){return function(){return e(f)}}(A.kP,l)
k[$.dt()]=l
q={pages:o,read:n,picture:m,close:k}
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$fg,r)},
fs(a,b,c){return A.lp(a,b,c)},
lp(a,b,c){var s=0,r=A.P(t.X),q,p,o,n,m,l,k,j,i
var $async$fs=A.Q(function(d,e){if(d===1)return A.M(e,r)
for(;;)switch(s){case 0:j={}
i=new A.dQ()
$.hK()
p=$.hl.$0()
i.a=p
i.b=null
o=A.f([],t.s)
j.a=null
s=3
return A.F(A.cx(a,b,o,new A.ft(j),c),$async$fs)
case 3:n=e
if(a.a.d)throw A.d(A.bX("closed"))
p=n.a
m=n.b
l=A.f([],t.aX)
for(k=J.ae(n.c);k.l();)l.push(A.kS(k.gm()))
q=A.fX(A.Y(["w",p,"h",m,"charts",l,"log",o,"error",A.hz(j.a),"ms",i.gbN()],t.N,t.X))
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$fs,r)},
kS(a){var s,r,q,p,o,n,m=a.d,l=a.gbL(),k=A.f([],t.J)
for(s=a.c,r=s.length,q=t.N,p=t.K,o=0;o<s.length;s.length===r||(0,A.y)(s),++o){n=s[o]
k.push(A.Y(["num",n.f,"y0",n.a,"y1",n.b,"cells",n.d,"spans",n.c],q,p))}return A.Y(["cell",a.b,"labelled",m,"bbox",l,"rows",k],q,t.X)},
l4(a,b){var s=$.jo().c4(new A.fa(a,b),b)
$.kO=s.a7(new A.fb(b),new A.fc(),t.o)
return s},
fo(a,b){return A.am(new v.G.Promise(A.f9(new A.fr(a,b))))},
h_:function h_(){},
fZ:function fZ(a,b){this.a=a
this.b=b},
fl:function fl(a){this.a=a},
fk:function fk(a,b,c){this.a=a
this.b=b
this.c=c},
fh:function fh(a,b,c){this.a=a
this.b=b
this.c=c},
fm:function fm(a){this.a=a},
fj:function fj(a,b,c){this.a=a
this.b=b
this.c=c},
fn:function fn(a){this.a=a},
fi:function fi(a){this.a=a},
ft:function ft(a){this.a=a},
fa:function fa(a,b){this.a=a
this.b=b},
fb:function fb(a){this.a=a},
fc:function fc(){},
fr:function fr(a,b){this.a=a
this.b=b},
fp:function fp(a,b){this.a=a
this.b=b},
fq:function fq(a){this.a=a},
jb(a){return v.mangledGlobalNames[a]},
ma(a){throw A.I(new A.cT("Field '"+a+"' has been assigned during initialization."),new Error())}},B={}
var w=[A,J,B]
var $={}
A.hg.prototype={}
J.cM.prototype={
K(a,b){return a===b},
gv(a){return A.d5(a)},
j(a){return"Instance of '"+A.d6(a)+"'"},
gB(a){return A.bc(A.hB(this))}}
J.cO.prototype={
j(a){return String(a)},
gv(a){return a?519018:218159},
gB(a){return A.bc(t.y)},
$it:1,
$ii:1}
J.bK.prototype={
K(a,b){return null==b},
j(a){return"null"},
gv(a){return 0},
$it:1,
$iE:1}
J.bL.prototype={$il:1}
J.aF.prototype={
gv(a){return 0},
j(a){return String(a)}}
J.d4.prototype={}
J.bo.prototype={}
J.a2.prototype={
j(a){var s=a[$.jd()]
if(s==null)s=a[$.dt()]
if(s==null)return this.bf(a)
return"JavaScript function for "+J.bA(s)},
$iaT:1}
J.bk.prototype={
gv(a){return 0},
j(a){return String(a)}}
J.bl.prototype={
gv(a){return 0},
j(a){return String(a)}}
J.n.prototype={
n(a,b){A.x(a).c.a(b)
a.$flags&1&&A.J(a,29)
a.push(b)},
c_(a,b){var s
a.$flags&1&&A.J(a,"removeAt",1)
s=a.length
if(b>=s)throw A.d(A.hm(b,null))
return a.splice(b,1)[0]},
bT(a,b,c){var s
A.x(a).c.a(c)
a.$flags&1&&A.J(a,"insert",2)
s=a.length
if(b>s)throw A.d(A.hm(b,null))
a.splice(b,0,c)},
aI(a,b){var s=A.x(a)
return new A.p(a,s.h("i(1)").a(b),s.h("p<1>"))},
ac(a,b){var s
A.x(a).h("e<1>").a(b)
a.$flags&1&&A.J(a,"addAll",2)
if(Array.isArray(b)){this.bl(a,b)
return}for(s=J.ae(b);s.l();)a.push(s.gm())},
bl(a,b){var s,r
t.w.a(b)
s=b.length
if(s===0)return
if(a===b)throw A.d(A.R(a))
for(r=0;r<s;++r)a.push(b[r])},
R(a,b,c){var s=A.x(a)
return new A.at(a,s.q(c).h("1(2)").a(b),s.h("@<1>").q(c).h("at<1,2>"))},
G(a,b){return A.dR(a,b,null,A.x(a).c)},
bY(a,b){var s,r,q
A.x(a).h("1(1,1)").a(b)
s=a.length
if(s===0)throw A.d(A.bI())
if(0>=s)return A.a(a,0)
r=a[0]
for(q=1;q<s;++q){r=b.$2(r,a[q])
if(s!==a.length)throw A.d(A.R(a))}return r},
ai(a,b,c,d){var s,r,q
d.a(b)
A.x(a).q(d).h("1(1,2)").a(c)
s=a.length
for(r=b,q=0;q<s;++q){r=c.$2(r,a[q])
if(a.length!==s)throw A.d(A.R(a))}return r},
C(a,b){if(!(b>=0&&b<a.length))return A.a(a,b)
return a[b]},
aM(a,b,c){var s=a.length
if(b>s)throw A.d(A.aa(b,0,s,"start",null))
if(c<b||c>s)throw A.d(A.aa(c,b,s,"end",null))
if(b===c)return A.f([],A.x(a))
return A.f(a.slice(b,c),A.x(a))},
gM(a){if(a.length>0)return a[0]
throw A.d(A.bI())},
ga4(a){var s=a.length
if(s>0)return a[s-1]
throw A.d(A.bI())},
gaK(a){var s=a.length
if(s===1){if(0>=s)return A.a(a,0)
return a[0]}if(s===0)throw A.d(A.bI())
throw A.d(A.hY())},
O(a,b){var s,r
A.x(a).h("i(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(b.$1(a[r]))return!0
if(a.length!==s)throw A.d(A.R(a))}return!1},
ah(a,b){var s,r
A.x(a).h("i(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(!b.$1(a[r]))return!1
if(a.length!==s)throw A.d(A.R(a))}return!0},
a9(a,b){var s,r,q,p,o,n=A.x(a)
n.h("b(1,1)?").a(b)
a.$flags&2&&A.J(a,"sort")
s=a.length
if(s<2)return
if(b==null)b=J.l8()
if(s===2){r=a[0]
q=a[1]
n=b.$2(r,q)
if(typeof n!=="number")return n.c9()
if(n>0){a[0]=q
a[1]=r}return}p=0
if(n.c.b(null))for(o=0;o<a.length;++o)if(a[o]===void 0){a[o]=null;++p}a.sort(A.bw(b,2))
if(p>0)this.bC(a,p)},
bC(a,b){var s,r=a.length
for(;s=r-1,r>0;r=s)if(a[s]===null){a[s]=void 0;--b
if(b===0)break}},
gu(a){return a.length===0},
gJ(a){return a.length!==0},
j(a){return A.hf(a,"[","]")},
gt(a){return new J.bB(a,a.length,A.x(a).h("bB<1>"))},
gv(a){return A.d5(a)},
gk(a){return a.length},
i(a,b){if(!(b>=0&&b<a.length))throw A.d(A.fK(a,b))
return a[b]},
p(a,b,c){A.x(a).c.a(c)
a.$flags&2&&A.J(a)
if(!(b>=0&&b<a.length))throw A.d(A.fK(a,b))
a[b]=c},
bS(a,b){var s
A.x(a).h("i(1)").a(b)
if(0>=a.length)return-1
for(s=0;s<a.length;++s)if(b.$1(a[s]))return s
return-1},
$ik:1,
$ie:1,
$ih:1}
J.cN.prototype={
c5(a){var s,r,q
if(!Array.isArray(a))return null
s=a.$flags|0
if((s&4)!==0)r="const, "
else if((s&2)!==0)r="unmodifiable, "
else r=(s&1)!==0?"fixed, ":""
q="Instance of '"+A.d6(a)+"'"
if(r==="")return q
return q+" ("+r+"length: "+a.length+")"}}
J.dD.prototype={}
J.bB.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=q.length
if(r.b!==p){q=A.y(q)
throw A.d(q)}s=r.c
if(s>=p){r.d=null
return!1}r.d=q[s]
r.c=s+1
return!0},
$iC:1}
J.bj.prototype={
F(a,b){var s
A.iv(b)
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){s=this.gaG(b)
if(this.gaG(a)===s)return 0
if(this.gaG(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gaG(a){return a===0?1/a<0:a<0},
E(a){var s
if(a>=-2147483648&&a<=2147483647)return a|0
if(isFinite(a)){s=a<0?Math.ceil(a):Math.floor(a)
return s+0}throw A.d(A.c3(""+a+".toInt()"))},
H(a){var s,r
if(a>=0){if(a<=2147483647){s=a|0
return a===s?s:s+1}}else if(a>=-2147483648)return a|0
r=Math.ceil(a)
if(isFinite(r))return r
throw A.d(A.c3(""+a+".ceil()"))},
A(a){var s,r
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){s=a|0
return a===s?s:s-1}r=Math.floor(a)
if(isFinite(r))return r
throw A.d(A.c3(""+a+".floor()"))},
a6(a){if(a>0){if(a!==1/0)return Math.round(a)}else if(a>-1/0)return 0-Math.round(0-a)
throw A.d(A.c3(""+a+".round()"))},
c0(a){if(a<0)return-Math.round(-a)
else return Math.round(a)},
j(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gv(a){var s,r,q,p,o=a|0
if(a===o)return o&536870911
s=Math.abs(a)
r=Math.log(s)/0.6931471805599453|0
q=Math.pow(2,r)
p=s<1?s/q:q/s
return((p*9007199254740992|0)+(p*3542243181176521|0))*599197+r*1259&536870911},
bd(a,b){var s=a%b
if(s===0)return 0
if(s>0)return s
return s+b},
a1(a,b){return(a|0)===a?a/b|0:this.bJ(a,b)},
bJ(a,b){var s=a/b
if(s>=-2147483648&&s<=2147483647)return s|0
if(s>0){if(s!==1/0)return Math.floor(s)}else if(s>-1/0)return Math.ceil(s)
throw A.d(A.c3("Result of truncating division is "+A.q(s)+": "+A.q(a)+" ~/ "+b))},
aY(a,b){var s
if(a>0)s=this.bH(a,b)
else{s=b>31?31:b
s=a>>s>>>0}return s},
bH(a,b){return b>31?0:a>>>b},
gB(a){return A.bc(t.q)},
$ia1:1,
$ic:1,
$ia_:1}
J.bJ.prototype={
gB(a){return A.bc(t.S)},
$it:1,
$ib:1}
J.cP.prototype={
gB(a){return A.bc(t.i)},
$it:1}
J.aU.prototype={
Y(a,b,c){return a.substring(b,A.hn(b,c,a.length))},
ak(a){var s,r,q,p=a.trim(),o=p.length
if(o===0)return p
if(0>=o)return A.a(p,0)
if(p.charCodeAt(0)===133){s=J.jT(p,1)
if(s===o)return""}else s=0
r=o-1
if(!(r>=0))return A.a(p,r)
q=p.charCodeAt(r)===133?J.jU(p,r):o
if(s===0&&q===o)return p
return p.substring(s,q)},
W(a,b){var s,r
if(0>=b)return""
if(b===1||a.length===0)return a
if(b!==b>>>0)throw A.d(B.C)
for(s=a,r="";;){if((b&1)===1)r=s+r
b=b>>>1
if(b===0)break
s+=s}return r},
bX(a,b,c){var s=b-a.length
if(s<=0)return a
return this.W(c,s)+a},
F(a,b){var s
A.an(b)
if(a===b)s=0
else s=a<b?-1:1
return s},
j(a){return a},
gv(a){var s,r,q
for(s=a.length,r=0,q=0;q<s;++q){r=r+a.charCodeAt(q)&536870911
r=r+((r&524287)<<10)&536870911
r^=r>>6}r=r+((r&67108863)<<3)&536870911
r^=r>>11
return r+((r&16383)<<15)&536870911},
gB(a){return A.bc(t.N)},
gk(a){return a.length},
$it:1,
$ia1:1,
$iH:1}
A.aI.prototype={
gt(a){return new A.bD(J.ae(this.gL()),A.u(this).h("bD<1,2>"))},
gk(a){return J.aM(this.gL())},
gu(a){return J.hN(this.gL())},
gJ(a){return J.jw(this.gL())},
G(a,b){var s=A.u(this)
return A.jD(J.hO(this.gL(),b),s.c,s.y[1])},
C(a,b){return A.u(this).y[1].a(J.hc(this.gL(),b))},
j(a){return J.bA(this.gL())}}
A.bD.prototype={
l(){return this.a.l()},
gm(){return this.$ti.y[1].a(this.a.gm())},
$iC:1}
A.aO.prototype={
gL(){return this.a}}
A.c8.prototype={$ik:1}
A.c6.prototype={
i(a,b){return this.$ti.y[1].a(J.aL(this.a,b))},
p(a,b,c){var s=this.$ti
J.dv(this.a,b,s.c.a(s.y[1].a(c)))},
$ik:1,
$ih:1}
A.af.prototype={
gL(){return this.a}}
A.cT.prototype={
j(a){return"LateInitializationError: "+this.a}}
A.dO.prototype={}
A.k.prototype={}
A.Z.prototype={
gt(a){var s=this
return new A.ar(s,s.gk(s),A.u(s).h("ar<Z.E>"))},
gu(a){return this.gk(this)===0},
R(a,b,c){var s=A.u(this)
return new A.at(this,s.q(c).h("1(Z.E)").a(b),s.h("@<Z.E>").q(c).h("at<1,2>"))},
G(a,b){return A.dR(this,b,null,A.u(this).h("Z.E"))}}
A.b2.prototype={
bh(a,b,c,d){var s,r=this.b
A.ab(r,"start")
s=this.c
if(s!=null){A.ab(s,"end")
if(r>s)throw A.d(A.aa(r,0,s,"start",null))}},
gbs(){var s=J.aM(this.a),r=this.c
if(r==null||r>s)return s
return r},
gbI(){var s=J.aM(this.a),r=this.b
if(r>s)return s
return r},
gk(a){var s,r=J.aM(this.a),q=this.b
if(q>=r)return 0
s=this.c
if(s==null||s>=r)return r-q
return s-q},
C(a,b){var s=this,r=s.gbI()+b
if(b<0||r>=s.gbs())throw A.d(A.dA(b,s.gk(0),s,"index"))
return J.hc(s.a,r)},
G(a,b){var s,r,q=this
A.ab(b,"count")
s=q.b+b
r=q.c
if(r!=null&&s>=r)return new A.aS(q.$ti.h("aS<1>"))
return A.dR(q.a,s,r,q.$ti.c)},
b8(a,b){var s,r,q,p=this,o=p.b,n=p.a,m=J.ao(n),l=m.gk(n),k=p.c
if(k!=null&&k<l)l=k
s=l-o
if(s<=0){n=J.i_(0,p.$ti.c)
return n}r=A.hi(s,m.C(n,o),!1,p.$ti.c)
for(q=1;q<s;++q){B.a.p(r,q,m.C(n,o+q))
if(m.gk(n)<l)throw A.d(A.R(p))}return r}}
A.ar.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=J.ao(q),o=p.gk(q)
if(r.b!==o)throw A.d(A.R(q))
s=r.c
if(s>=o){r.d=null
return!1}r.d=p.C(q,s);++r.c
return!0},
$iC:1}
A.as.prototype={
gt(a){var s=this.a
return new A.bQ(s.gt(s),this.b,A.u(this).h("bQ<1,2>"))},
gk(a){var s=this.a
return s.gk(s)},
gu(a){var s=this.a
return s.gu(s)},
C(a,b){var s=this.a
return this.b.$1(s.C(s,b))}}
A.aR.prototype={$ik:1}
A.bQ.prototype={
l(){var s=this,r=s.b
if(r.l()){s.a=s.c.$1(r.gm())
return!0}s.a=null
return!1},
gm(){var s=this.a
return s==null?this.$ti.y[1].a(s):s},
$iC:1}
A.at.prototype={
gk(a){return J.aM(this.a)},
C(a,b){return this.b.$1(J.hc(this.a,b))}}
A.p.prototype={
gt(a){return new A.c4(J.ae(this.a),this.b,this.$ti.h("c4<1>"))},
R(a,b,c){var s=this.$ti
return new A.as(this,s.q(c).h("1(2)").a(b),s.h("@<1>").q(c).h("as<1,2>"))}}
A.c4.prototype={
l(){var s,r
for(s=this.a,r=this.b;s.l();)if(r.$1(s.gm()))return!0
return!1},
gm(){return this.a.gm()},
$iC:1}
A.av.prototype={
G(a,b){A.dw(b,"count",t.S)
A.ab(b,"count")
return new A.av(this.a,this.b+b,A.u(this).h("av<1>"))},
gt(a){var s=this.a
return new A.c0(s.gt(s),this.b,A.u(this).h("c0<1>"))}}
A.bh.prototype={
gk(a){var s=this.a,r=s.gk(s)-this.b
if(r>=0)return r
return 0},
G(a,b){A.dw(b,"count",t.S)
A.ab(b,"count")
return new A.bh(this.a,this.b+b,this.$ti)},
$ik:1}
A.c0.prototype={
l(){var s,r
for(s=this.a,r=0;r<this.b;++r)s.l()
this.b=0
return s.l()},
gm(){return this.a.gm()},
$iC:1}
A.aS.prototype={
gt(a){return B.v},
gu(a){return!0},
gk(a){return 0},
C(a,b){throw A.d(A.aa(b,0,0,"index",null))},
R(a,b,c){this.$ti.q(c).h("1(2)").a(b)
return new A.aS(c.h("aS<0>"))},
G(a,b){A.ab(b,"count")
return this}}
A.bF.prototype={
l(){return!1},
gm(){throw A.d(A.bI())},
$iC:1}
A.W.prototype={}
A.ct.prototype={}
A.U.prototype={$r:"+(1,2)",$s:1}
A.az.prototype={$r:"+(1,2,3,4)",$s:2}
A.cj.prototype={$r:"+gray,h,ox,oy,pageH,pageW,s,w(1,2,3,4,5,6,7,8)",$s:3}
A.bE.prototype={
gu(a){return this.gk(this)===0},
j(a){return A.hj(this)},
gU(){return new A.br(this.bP(),A.u(this).h("br<X<1,2>>"))},
bP(){var s=this
return function(){var r=0,q=1,p=[],o,n,m,l,k
return function $async$gU(a,b,c){if(b===1){p.push(c)
r=q}for(;;)switch(r){case 0:o=s.gN(),o=o.gt(o),n=A.u(s),m=n.y[1],n=n.h("X<1,2>")
case 2:if(!o.l()){r=3
break}l=o.gm()
k=s.i(0,l)
r=4
return a.b=new A.X(l,k==null?m.a(k):k,n),1
case 4:r=2
break
case 3:return 0
case 1:return a.c=p.at(-1),3}}}},
$ia5:1}
A.aP.prototype={
gk(a){return this.b.length},
gaV(){var s=this.$keys
if(s==null){s=Object.keys(this.a)
this.$keys=s}return s},
af(a){if(typeof a!="string")return!1
if("__proto__"===a)return!1
return this.a.hasOwnProperty(a)},
i(a,b){if(!this.af(b))return null
return this.b[this.a[b]]},
P(a,b){var s,r,q,p
this.$ti.h("~(1,2)").a(b)
s=this.gaV()
r=this.b
for(q=s.length,p=0;p<q;++p)b.$2(s[p],r[p])},
gN(){return new A.cc(this.gaV(),this.$ti.h("cc<1>"))}}
A.cc.prototype={
gk(a){return this.a.length},
gu(a){return 0===this.a.length},
gJ(a){return 0!==this.a.length},
gt(a){var s=this.a
return new A.cd(s,s.length,this.$ti.h("cd<1>"))}}
A.cd.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c
if(r>=s.b){s.d=null
return!1}s.d=s.a[r]
s.c=r+1
return!0},
$iC:1}
A.dM.prototype={
$0(){return B.b.A(1000*this.a.now())},
$S:19}
A.c_.prototype={}
A.dT.prototype={
I(a){var s,r,q=this,p=new RegExp(q.a).exec(a)
if(p==null)return null
s=Object.create(null)
r=q.b
if(r!==-1)s.arguments=p[r+1]
r=q.c
if(r!==-1)s.argumentsExpr=p[r+1]
r=q.d
if(r!==-1)s.expr=p[r+1]
r=q.e
if(r!==-1)s.method=p[r+1]
r=q.f
if(r!==-1)s.receiver=p[r+1]
return s}}
A.bV.prototype={
j(a){return"Null check operator used on a null value"}}
A.cR.prototype={
j(a){var s,r=this,q="NoSuchMethodError: method not found: '",p=r.b
if(p==null)return"NoSuchMethodError: "+r.a
s=r.c
if(s==null)return q+p+"' ("+r.a+")"
return q+p+"' on '"+s+"' ("+r.a+")"}}
A.db.prototype={
j(a){var s=this.a
return s.length===0?"Error":"Error: "+s}}
A.dL.prototype={
j(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"}}
A.bG.prototype={}
A.cl.prototype={
j(a){var s,r=this.b
if(r!=null)return r
r=this.a
s=r!==null&&typeof r==="object"?r.stack:null
return this.b=s==null?"":s},
$iaH:1}
A.aD.prototype={
j(a){var s=this.constructor,r=s==null?null:s.name
return"Closure '"+A.jc(r==null?"unknown":r)+"'"},
$iaT:1,
gc8(){return this},
$C:"$1",
$R:1,
$D:null}
A.cB.prototype={$C:"$0",$R:0}
A.cC.prototype={$C:"$2",$R:2}
A.d9.prototype={}
A.d8.prototype={
j(a){var s=this.$static_name
if(s==null)return"Closure of unknown static method"
return"Closure '"+A.jc(s)+"'"}}
A.bg.prototype={
K(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.bg))return!1
return this.$_target===b.$_target&&this.a===b.a},
gv(a){return(A.h4(this.a)^A.d5(this.$_target))>>>0},
j(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.d6(this.a)+"'")}}
A.d7.prototype={
j(a){return"RuntimeError: "+this.a}}
A.aV.prototype={
gk(a){return this.a},
gu(a){return this.a===0},
gN(){return new A.bP(this,A.u(this).h("bP<1>"))},
gU(){return new A.aW(this,A.u(this).h("aW<1,2>"))},
i(a,b){var s,r,q,p,o=null
if(typeof b=="string"){s=this.b
if(s==null)return o
r=s[b]
q=r==null?o:r.b
return q}else if(typeof b=="number"&&(b&0x3fffffff)===b){p=this.c
if(p==null)return o
r=p[b]
q=r==null?o:r.b
return q}else return this.bU(b)},
bU(a){var s,r,q=this.d
if(q==null)return null
s=this.bw(q,a)
r=this.aE(s,a)
if(r<0)return null
return s[r].b},
p(a,b,c){var s,r,q,p,o,n,m=this,l=A.u(m)
l.c.a(b)
l.y[1].a(c)
if(typeof b=="string"){s=m.b
m.aN(s==null?m.b=m.aB():s,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){r=m.c
m.aN(r==null?m.c=m.aB():r,b,c)}else{q=m.d
if(q==null)q=m.d=m.aB()
p=m.aD(b)
o=q[p]
if(o==null)q[p]=[m.aC(b,c)]
else{n=m.aE(o,b)
if(n>=0)o[n].b=c
else o.push(m.aC(b,c))}}},
bZ(a,b){if(typeof b=="number"&&(b&0x3fffffff)===b)return this.bB(this.c,b)
else return this.bV(b)},
bV(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.aD(a)
r=n[s]
q=o.aE(r,a)
if(q<0)return null
p=r.splice(q,1)[0]
o.b0(p)
if(r.length===0)delete n[s]
return p.b},
P(a,b){var s,r,q=this
A.u(q).h("~(1,2)").a(b)
s=q.e
r=q.r
while(s!=null){b.$2(s.a,s.b)
if(r!==q.r)throw A.d(A.R(q))
s=s.c}},
aN(a,b,c){var s,r=A.u(this)
r.c.a(b)
r.y[1].a(c)
s=a[b]
if(s==null)a[b]=this.aC(b,c)
else s.b=c},
bB(a,b){var s
if(a==null)return null
s=a[b]
if(s==null)return null
this.b0(s)
delete a[b]
return s.b},
aA(){this.r=this.r+1&1073741823},
aC(a,b){var s=this,r=A.u(s),q=new A.dG(r.c.a(a),r.y[1].a(b))
if(s.e==null)s.e=s.f=q
else{r=s.f
r.toString
q.d=r
s.f=r.c=q}++s.a
s.aA()
return q},
b0(a){var s=this,r=a.d,q=a.c
if(r==null)s.e=q
else r.c=q
if(q==null)s.f=r
else q.d=r;--s.a
s.aA()},
aD(a){return J.ai(a)&1073741823},
bw(a,b){return a[this.aD(b)]},
aE(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.bz(a[r].a,b))return r
return-1},
j(a){return A.hj(this)},
aB(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
$ii2:1}
A.dG.prototype={}
A.bP.prototype={
gk(a){return this.a.a},
gu(a){return this.a.a===0},
gt(a){var s=this.a
return new A.bO(s,s.r,s.e,this.$ti.h("bO<1>"))}}
A.bO.prototype={
gm(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.d(A.R(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.a
r.c=s.c
return!0}},
$iC:1}
A.dH.prototype={
gk(a){return this.a.a},
gu(a){return this.a.a===0},
gt(a){var s=this.a
return new A.aX(s,s.r,s.e,this.$ti.h("aX<1>"))}}
A.aX.prototype={
gm(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.d(A.R(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.b
r.c=s.c
return!0}},
$iC:1}
A.aW.prototype={
gk(a){return this.a.a},
gu(a){return this.a.a===0},
gt(a){var s=this.a
return new A.bN(s,s.r,s.e,this.$ti.h("bN<1,2>"))}}
A.bN.prototype={
gm(){var s=this.d
s.toString
return s},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.d(A.R(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=new A.X(s.a,s.b,r.$ti.h("X<1,2>"))
r.c=s.c
return!0}},
$iC:1}
A.fT.prototype={
$1(a){return this.a(a)},
$S:15}
A.fU.prototype={
$2(a,b){return this.a(a,b)},
$S:39}
A.fV.prototype={
$1(a){return this.a(A.an(a))},
$S:41}
A.al.prototype={
j(a){return this.b_(!1)},
b_(a){var s,r,q,p,o,n=this.bu(),m=this.az(),l=(a?"Record ":"")+"("
for(s=n.length,r="",q=0;q<s;++q,r=", "){l+=r
p=n[q]
if(typeof p=="string")l=l+p+": "
if(!(q<m.length))return A.a(m,q)
o=m[q]
l=a?l+A.i5(o):l+A.q(o)}l+=")"
return l.charCodeAt(0)==0?l:l},
bu(){var s,r=this.$s
while($.el.length<=r)B.a.n($.el,null)
s=$.el[r]
if(s==null){s=this.bp()
B.a.p($.el,r,s)}return s},
bp(){var s,r,q,p=this.$r,o=p.indexOf("("),n=p.substring(1,o),m=p.substring(o),l=m==="()"?0:m.replace(/[^,]/g,"").length+1,k=t.K,j=J.hZ(l,k)
for(s=0;s<l;++s)j[s]=s
if(n!==""){r=n.split(",")
s=r.length
for(q=l;s>0;){--q;--s
B.a.p(j,q,r[s])}}j=A.jX(j,!1,k)
j.$flags=3
return j}}
A.bq.prototype={
az(){return[this.a,this.b]},
K(a,b){if(b==null)return!1
return b instanceof A.bq&&this.$s===b.$s&&J.bz(this.a,b.a)&&J.bz(this.b,b.b)},
gv(a){return A.hk(this.$s,this.a,this.b,B.i)}}
A.b9.prototype={
az(){return this.a},
K(a,b){if(b==null)return!1
return b instanceof A.b9&&this.$s===b.$s&&A.kw(this.a,b.a)},
gv(a){return A.hk(this.$s,A.k_(this.a),B.i,B.i)}}
A.cQ.prototype={
j(a){return"RegExp/"+this.a+"/"+this.b.flags},
bQ(a){var s=this.b.exec(a)
if(s==null)return null
return new A.ek(s)},
$ikc:1}
A.ek.prototype={}
A.aG.prototype={
gB(a){return B.ao},
bK(a,b,c){var s
A.hy(a,b,c)
s=new Uint8ClampedArray(a,b)
return s},
b1(a){return this.bK(a,0,null)},
$it:1,
$iaG:1,
$ibC:1}
A.aZ.prototype={$iaZ:1}
A.bT.prototype={
gb3(a){if(((a.$flags|0)&2)!==0)return new A.dl(a.buffer)
else return a.buffer},
bx(a,b,c,d){var s=A.aa(b,0,c,d,null)
throw A.d(s)},
aP(a,b,c,d){if(b>>>0!==b||b>c)this.bx(a,b,c,d)}}
A.dl.prototype={
b1(a){var s=A.jY(this.a,0,null)
s.$flags=3
return s},
$ibC:1}
A.cU.prototype={
gB(a){return B.ap},
$it:1,
$ihe:1}
A.S.prototype={
gk(a){return a.length},
bF(a,b,c,d,e){var s,r,q=a.length
this.aP(a,b,q,"start")
this.aP(a,c,q,"end")
if(b>c)throw A.d(A.aa(b,0,c,null,null))
s=c-b
r=d.length
if(r-e<s)throw A.d(A.dP("Not enough elements"))
if(e!==0||r!==s)d=d.subarray(e,e+s)
a.set(d,b)},
$ia3:1}
A.bS.prototype={
i(a,b){A.aA(b,a,a.length)
return a[b]},
p(a,b,c){A.A(c)
a.$flags&2&&A.J(a)
A.aA(b,a,a.length)
a[b]=c},
$ik:1,
$ie:1,
$ih:1}
A.a6.prototype={
p(a,b,c){A.D(c)
a.$flags&2&&A.J(a)
A.aA(b,a,a.length)
a[b]=c},
an(a,b,c,d,e){t.hb.a(d)
a.$flags&2&&A.J(a,5)
if(t.eB.b(d)){this.bF(a,b,c,d,e)
return}this.bg(a,b,c,d,e)},
be(a,b,c,d){return this.an(a,b,c,d,0)},
$ik:1,
$ie:1,
$ih:1}
A.cV.prototype={
gB(a){return B.aq},
$it:1,
$idx:1}
A.cW.prototype={
gB(a){return B.ar},
$it:1,
$idy:1}
A.cX.prototype={
gB(a){return B.as},
i(a,b){A.aA(b,a,a.length)
return a[b]},
$it:1,
$idB:1}
A.bR.prototype={
gB(a){return B.at},
i(a,b){A.aA(b,a,a.length)
return a[b]},
$it:1,
$ibH:1}
A.cY.prototype={
gB(a){return B.au},
i(a,b){A.aA(b,a,a.length)
return a[b]},
$it:1,
$idC:1}
A.cZ.prototype={
gB(a){return B.aw},
i(a,b){A.aA(b,a,a.length)
return a[b]},
$it:1,
$idV:1}
A.d_.prototype={
gB(a){return B.ax},
i(a,b){A.aA(b,a,a.length)
return a[b]},
$it:1,
$idW:1}
A.bU.prototype={
gB(a){return B.ay},
gk(a){return a.length},
i(a,b){A.aA(b,a,a.length)
return a[b]},
$it:1,
$idX:1}
A.au.prototype={
gB(a){return B.az},
gk(a){return a.length},
i(a,b){A.aA(b,a,a.length)
return a[b]},
$it:1,
$iau:1,
$iT:1}
A.cf.prototype={}
A.cg.prototype={}
A.ch.prototype={}
A.ci.prototype={}
A.ag.prototype={
h(a){return A.cr(v.typeUniverse,this,a)},
q(a){return A.ir(v.typeUniverse,this,a)}}
A.df.prototype={}
A.ep.prototype={
j(a){return A.a7(this.a,null)}}
A.de.prototype={
j(a){return this.a}}
A.cn.prototype={$iax:1}
A.dZ.prototype={
$1(a){var s=this.a,r=s.a
s.a=null
r.$0()},
$S:6}
A.dY.prototype={
$1(a){var s,r
this.a.a=t.M.a(a)
s=this.b
r=this.c
s.firstChild?s.removeChild(r):s.appendChild(r)},
$S:20}
A.e_.prototype={
$0(){this.a.$0()},
$S:18}
A.e0.prototype={
$0(){this.a.$0()},
$S:18}
A.en.prototype={
bi(a,b){if(self.setTimeout!=null)self.setTimeout(A.bw(new A.eo(this,b),0),a)
else throw A.d(A.c3("`setTimeout()` not found."))}}
A.eo.prototype={
$0(){this.b.$0()},
$S:0}
A.c5.prototype={
ad(a){var s,r=this,q=r.$ti
q.h("1/?").a(a)
if(a==null)a=q.c.a(a)
if(!r.b)r.a.ap(a)
else{s=r.a
if(q.h("K<1>").b(a))s.aO(a)
else s.aT(a)}},
ae(a,b){var s
if(b==null)b=A.cA(a)
s=this.a
if(this.b)s.au(new A.a0(a,b))
else s.Z(new A.a0(a,b))},
a3(a){return this.ae(a,null)},
$icE:1}
A.eP.prototype={
$1(a){return this.a.$2(0,a)},
$S:7}
A.eQ.prototype={
$2(a,b){this.a.$2(1,new A.bG(a,t.l.a(b)))},
$S:64}
A.fA.prototype={
$2(a,b){this.a(A.D(a),b)},
$S:56}
A.cm.prototype={
gm(){var s=this.b
return s==null?this.$ti.c.a(s):s},
bD(a,b){var s,r,q
a=A.D(a)
b=b
s=this.a
for(;;)try{r=s(this,a,b)
return r}catch(q){b=q
a=1}},
l(){var s,r,q,p,o=this,n=null,m=0
for(;;){s=o.d
if(s!=null)try{if(s.l()){o.b=s.gm()
return!0}else o.d=null}catch(r){n=r
m=1
o.d=null}q=o.bD(m,n)
if(1===q)return!0
if(0===q){o.b=null
p=o.e
if(p==null||p.length===0){o.a=A.ik
return!1}if(0>=p.length)return A.a(p,-1)
o.a=p.pop()
m=0
n=null
continue}if(2===q){m=0
n=null
continue}if(3===q){n=o.c
o.c=null
p=o.e
if(p==null||p.length===0){o.b=null
o.a=A.ik
throw n
return!1}if(0>=p.length)return A.a(p,-1)
o.a=p.pop()
m=1
continue}throw A.d(A.dP("sync*"))}return!1},
ca(a){var s,r,q=this
if(a instanceof A.br){s=a.a()
r=q.e
if(r==null)r=q.e=[]
B.a.n(r,q.a)
q.a=s
return 2}else{q.d=J.ae(a)
return 2}},
$iC:1}
A.br.prototype={
gt(a){return new A.cm(this.a(),this.$ti.h("cm<1>"))}}
A.a0.prototype={
j(a){return A.q(this.a)},
$iz:1,
gX(){return this.b}}
A.dz.prototype={
$0(){this.c.a(null)
this.b.bn(null)},
$S:0}
A.c7.prototype={
ae(a,b){var s=this.a
if((s.a&30)!==0)throw A.d(A.dP("Future already completed"))
s.Z(A.iH(a,b))},
a3(a){return this.ae(a,null)},
$icE:1}
A.b3.prototype={
ad(a){var s,r=this.$ti
r.h("1/?").a(a)
s=this.a
if((s.a&30)!==0)throw A.d(A.dP("Future already completed"))
s.ap(r.h("1/").a(a))}}
A.b5.prototype={
bW(a){if((this.c&15)!==6)return!0
return this.b.b.aH(t.al.a(this.d),a.a,t.y,t.K)},
bR(a){var s,r=this,q=r.e,p=null,o=t.z,n=t.K,m=a.a,l=r.b.b
if(t.R.b(q))p=l.c2(q,m,a.b,o,n,t.l)
else p=l.aH(t.v.a(q),m,o,n)
try{o=r.$ti.h("2/").a(p)
return o}catch(s){if(t.eK.b(A.aC(s))){if((r.c&1)!==0)throw A.d(A.aN("The error handler of Future.then must return a value of the returned future's type","onError"))
throw A.d(A.aN("The error handler of Future.catchError must return a value of the future's type","onError"))}else throw s}}}
A.w.prototype={
a7(a,b,c){var s,r,q,p=this.$ti
p.q(c).h("1/(2)").a(a)
s=$.v
if(s===B.d){if(b!=null&&!t.R.b(b)&&!t.v.b(b))throw A.d(A.hd(b,"onError",u.c))}else{c.h("@<0/>").q(p.c).h("1(2)").a(a)
if(b!=null)b=A.lr(b,s)}r=new A.w(s,c.h("w<0>"))
q=b==null?1:3
this.ao(new A.b5(r,q,a,b,p.h("@<1>").q(c).h("b5<1,2>")))
return r},
c4(a,b){return this.a7(a,null,b)},
aZ(a,b,c){var s,r=this.$ti
r.q(c).h("1/(2)").a(a)
s=new A.w($.v,c.h("w<0>"))
this.ao(new A.b5(s,19,a,b,r.h("@<1>").q(c).h("b5<1,2>")))
return s},
bE(a){this.a=this.a&1|16
this.c=a},
aa(a){this.a=a.a&30|this.a&1
this.c=a.c},
ao(a){var s,r=this,q=r.a
if(q<=3){a.a=t.F.a(r.c)
r.c=a}else{if((q&4)!==0){s=t._.a(r.c)
if((s.a&24)===0){s.ao(a)
return}r.aa(s)}A.dq(null,null,r.b,t.M.a(new A.e5(r,a)))}},
aX(a){var s,r,q,p,o,n,m=this,l={}
l.a=a
if(a==null)return
s=m.a
if(s<=3){r=t.F.a(m.c)
m.c=a
if(r!=null){q=a.a
for(p=a;q!=null;p=q,q=o)o=q.a
p.a=r}}else{if((s&4)!==0){n=t._.a(m.c)
if((n.a&24)===0){n.aX(a)
return}m.aa(n)}l.a=m.ab(a)
A.dq(null,null,m.b,t.M.a(new A.ea(l,m)))}},
a0(){var s=t.F.a(this.c)
this.c=null
return this.ab(s)},
ab(a){var s,r,q
for(s=a,r=null;s!=null;r=s,s=q){q=s.a
s.a=r}return r},
bn(a){var s,r=this,q=r.$ti
q.h("1/").a(a)
if(q.h("K<1>").b(a))A.e8(a,r,!0)
else{s=r.a0()
q.c.a(a)
r.a=8
r.c=a
A.b6(r,s)}},
aT(a){var s,r=this
r.$ti.c.a(a)
s=r.a0()
r.a=8
r.c=a
A.b6(r,s)},
bo(a){var s,r,q=this
if((a.a&16)!==0){s=q.b===a.b
s=!(s||s)}else s=!1
if(s)return
r=q.a0()
q.aa(a)
A.b6(q,r)},
au(a){var s=this.a0()
this.bE(a)
A.b6(this,s)},
ap(a){var s=this.$ti
s.h("1/").a(a)
if(s.h("K<1>").b(a)){this.aO(a)
return}this.bm(a)},
bm(a){var s=this
s.$ti.c.a(a)
s.a^=2
A.dq(null,null,s.b,t.M.a(new A.e7(s,a)))},
aO(a){A.e8(this.$ti.h("K<1>").a(a),this,!1)
return},
Z(a){this.a^=2
A.dq(null,null,this.b,t.M.a(new A.e6(this,a)))},
$iK:1}
A.e5.prototype={
$0(){A.b6(this.a,this.b)},
$S:0}
A.ea.prototype={
$0(){A.b6(this.b,this.a.a)},
$S:0}
A.e9.prototype={
$0(){A.e8(this.a.a,this.b,!0)},
$S:0}
A.e7.prototype={
$0(){this.a.aT(this.b)},
$S:0}
A.e6.prototype={
$0(){this.a.au(this.b)},
$S:0}
A.ed.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null
try{q=k.a.a
j=q.b.b.c1(t.he.a(q.d),t.z)}catch(p){s=A.aC(p)
r=A.be(p)
if(k.c&&t.t.a(k.b.a.c).a===s){q=k.a
q.c=t.t.a(k.b.a.c)}else{q=s
o=r
if(o==null)o=A.cA(q)
n=k.a
n.c=new A.a0(q,o)
q=n}q.b=!0
return}if(j instanceof A.w&&(j.a&24)!==0){if((j.a&16)!==0){q=k.a
q.c=t.t.a(j.c)
q.b=!0}return}if(j instanceof A.w){m=k.b.a
l=new A.w(m.b,m.$ti)
j.a7(new A.ee(l,m),new A.ef(l),t.o)
q=k.a
q.c=l
q.b=!1}},
$S:0}
A.ee.prototype={
$1(a){this.a.bo(this.b)},
$S:6}
A.ef.prototype={
$2(a,b){A.bs(a)
t.l.a(b)
this.a.au(new A.a0(a,b))},
$S:65}
A.ec.prototype={
$0(){var s,r,q,p,o,n,m,l
try{q=this.a
p=q.a
o=p.$ti
n=o.c
m=n.a(this.b)
q.c=p.b.b.aH(o.h("2/(1)").a(p.d),m,o.h("2/"),n)}catch(l){s=A.aC(l)
r=A.be(l)
q=s
p=r
if(p==null)p=A.cA(q)
o=this.a
o.c=new A.a0(q,p)
o.b=!0}},
$S:0}
A.eb.prototype={
$0(){var s,r,q,p,o,n,m,l=this
try{s=t.t.a(l.a.a.c)
p=l.b
if(p.a.bW(s)&&p.a.e!=null){p.c=p.a.bR(s)
p.b=!1}}catch(o){r=A.aC(o)
q=A.be(o)
p=t.t.a(l.a.a.c)
if(p.a===r){n=l.b
n.c=p
p=n}else{p=r
n=q
if(n==null)n=A.cA(p)
m=l.b
m.c=new A.a0(p,n)
p=m}p.b=!0}},
$S:0}
A.dc.prototype={}
A.dj.prototype={}
A.cs.prototype={$iid:1}
A.di.prototype={
c3(a){var s,r,q
t.M.a(a)
try{if(B.d===$.v){a.$0()
return}A.iR(null,null,this,a,t.o)}catch(q){s=A.aC(q)
r=A.be(q)
A.hD(A.bs(s),t.l.a(r))}},
b2(a){return new A.em(this,t.M.a(a))},
c1(a,b){b.h("0()").a(a)
if($.v===B.d)return a.$0()
return A.iR(null,null,this,a,b)},
aH(a,b,c,d){c.h("@<0>").q(d).h("1(2)").a(a)
d.a(b)
if($.v===B.d)return a.$1(b)
return A.lt(null,null,this,a,b,c,d)},
c2(a,b,c,d,e,f){d.h("@<0>").q(e).q(f).h("1(2,3)").a(a)
e.a(b)
f.a(c)
if($.v===B.d)return a.$2(b,c)
return A.ls(null,null,this,a,b,c,d,e,f)},
b6(a,b,c,d){return b.h("@<0>").q(c).q(d).h("1(2,3)").a(a)}}
A.em.prototype={
$0(){return this.a.c3(this.b)},
$S:0}
A.fu.prototype={
$0(){A.jM(this.a,this.b)},
$S:0}
A.c9.prototype={
gk(a){return this.a},
gu(a){return this.a===0},
gN(){return new A.ca(this,this.$ti.h("ca<1>"))},
af(a){var s,r
if(typeof a=="string"&&a!=="__proto__"){s=this.b
return s==null?!1:s[a]!=null}else if(typeof a=="number"&&(a&1073741823)===a){r=this.c
return r==null?!1:r[a]!=null}else return this.br(a)},
br(a){var s=this.d
if(s==null)return!1
return this.S(this.aS(s,a),a)>=0},
i(a,b){var s,r,q
if(typeof b=="string"&&b!=="__proto__"){s=this.b
r=s==null?null:A.ig(s,b)
return r}else if(typeof b=="number"&&(b&1073741823)===b){q=this.c
r=q==null?null:A.ig(q,b)
return r}else return this.bv(b)},
bv(a){var s,r,q=this.d
if(q==null)return null
s=this.aS(q,a)
r=this.S(s,a)
return r<0?null:s[r+1]},
p(a,b,c){var s,r,q,p,o,n,m=this,l=m.$ti
l.c.a(b)
l.y[1].a(c)
if(typeof b=="string"&&b!=="__proto__"){s=m.b
m.aR(s==null?m.b=A.hq():s,b,c)}else if(typeof b=="number"&&(b&1073741823)===b){r=m.c
m.aR(r==null?m.c=A.hq():r,b,c)}else{q=m.d
if(q==null)q=m.d=A.hq()
p=A.h4(b)&1073741823
o=q[p]
if(o==null){A.hr(q,p,[b,c]);++m.a
m.e=null}else{n=m.S(o,b)
if(n>=0)o[n+1]=c
else{o.push(b,c);++m.a
m.e=null}}}},
P(a,b){var s,r,q,p,o,n,m=this,l=m.$ti
l.h("~(1,2)").a(b)
s=m.aU()
for(r=s.length,q=l.c,l=l.y[1],p=0;p<r;++p){o=s[p]
q.a(o)
n=m.i(0,o)
b.$2(o,n==null?l.a(n):n)
if(s!==m.e)throw A.d(A.R(m))}},
aU(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.hi(i.a,null,!1,t.z)
s=i.b
r=0
if(s!=null){q=Object.getOwnPropertyNames(s)
p=q.length
for(o=0;o<p;++o){h[r]=q[o];++r}}n=i.c
if(n!=null){q=Object.getOwnPropertyNames(n)
p=q.length
for(o=0;o<p;++o){h[r]=+q[o];++r}}m=i.d
if(m!=null){q=Object.getOwnPropertyNames(m)
p=q.length
for(o=0;o<p;++o){l=m[q[o]]
k=l.length
for(j=0;j<k;j+=2){h[r]=l[j];++r}}}return i.e=h},
aR(a,b,c){var s=this.$ti
s.c.a(b)
s.y[1].a(c)
if(a[b]==null){++this.a
this.e=null}A.hr(a,b,c)},
aS(a,b){return a[A.h4(b)&1073741823]}}
A.bp.prototype={
S(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;r+=2){q=a[r]
if(q==null?b==null:q===b)return r}return-1}}
A.ca.prototype={
gk(a){return this.a.a},
gu(a){return this.a.a===0},
gJ(a){return this.a.a!==0},
gt(a){var s=this.a
return new A.cb(s,s.aU(),this.$ti.h("cb<1>"))}}
A.cb.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.d(A.R(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$iC:1}
A.ce.prototype={
gt(a){var s=this,r=new A.b7(s,s.r,s.$ti.h("b7<1>"))
r.c=s.e
return r},
gk(a){return this.a},
gu(a){return this.a===0},
gJ(a){return this.a!==0},
b4(a,b){var s
if((b&1073741823)===b){s=this.c
if(s==null)return!1
return t.br.a(s[b])!=null}else return this.bq(b)},
bq(a){var s=this.d
if(s==null)return!1
return this.S(s[B.c.gv(a)&1073741823],a)>=0},
n(a,b){var s,r,q=this
q.$ti.c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.aQ(s==null?q.b=A.hs():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.aQ(r==null?q.c=A.hs():r,b)}else return q.bk(b)},
bk(a){var s,r,q,p=this
p.$ti.c.a(a)
s=p.d
if(s==null)s=p.d=A.hs()
r=J.ai(a)&1073741823
q=s[r]
if(q==null)s[r]=[p.ar(a)]
else{if(p.S(q,a)>=0)return!1
q.push(p.ar(a))}return!0},
aQ(a,b){this.$ti.c.a(b)
if(t.br.a(a[b])!=null)return!1
a[b]=this.ar(b)
return!0},
ar(a){var s=this,r=new A.dg(s.$ti.c.a(a))
if(s.e==null)s.e=s.f=r
else s.f=s.f.b=r;++s.a
s.r=s.r+1&1073741823
return r},
S(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.bz(a[r].a,b))return r
return-1}}
A.dg.prototype={}
A.b7.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c,q=s.a
if(s.b!==q.r)throw A.d(A.R(q))
else if(r==null){s.d=null
return!1}else{s.d=s.$ti.h("1?").a(r.a)
s.c=r.b
return!0}},
$iC:1}
A.o.prototype={
gt(a){return new A.ar(a,this.gk(a),A.a9(a).h("ar<o.E>"))},
C(a,b){return this.i(a,b)},
gu(a){return this.gk(a)===0},
gJ(a){return!this.gu(a)},
gaK(a){if(this.gk(a)===0)throw A.d(A.bI())
if(this.gk(a)>1)throw A.d(A.hY())
return this.i(a,0)},
ah(a,b){var s,r
A.a9(a).h("i(o.E)").a(b)
s=this.gk(a)
for(r=0;r<s;++r){if(!b.$1(this.i(a,r)))return!1
if(s!==this.gk(a))throw A.d(A.R(a))}return!0},
O(a,b){var s,r
A.a9(a).h("i(o.E)").a(b)
s=this.gk(a)
for(r=0;r<s;++r){if(b.$1(this.i(a,r)))return!0
if(s!==this.gk(a))throw A.d(A.R(a))}return!1},
aI(a,b){var s=A.a9(a)
return new A.p(a,s.h("i(o.E)").a(b),s.h("p<o.E>"))},
R(a,b,c){var s=A.a9(a)
return new A.at(a,s.q(c).h("1(o.E)").a(b),s.h("@<o.E>").q(c).h("at<1,2>"))},
ai(a,b,c,d){var s,r,q
d.a(b)
A.a9(a).q(d).h("1(1,o.E)").a(c)
s=this.gk(a)
for(r=b,q=0;q<s;++q){r=c.$2(r,this.i(a,q))
if(s!==this.gk(a))throw A.d(A.R(a))}return r},
G(a,b){return A.dR(a,b,null,A.a9(a).h("o.E"))},
D(a,b,c,d){var s
A.a9(a).h("o.E?").a(d)
A.hn(b,c,this.gk(a))
for(s=b;s<c;++s)this.p(a,s,d)},
an(a,b,c,d,e){var s,r,q,p,o
A.a9(a).h("e<o.E>").a(d)
A.hn(b,c,this.gk(a))
s=c-b
if(s===0)return
A.ab(e,"skipCount")
if(t.j.b(d)){r=e
q=d}else{q=J.hO(d,e).b8(0,!1)
r=0}p=J.ao(q)
if(r+s>p.gk(q))throw A.d(A.jP())
if(r<b)for(o=s-1;o>=0;--o)this.p(a,b+o,p.i(q,r+o))
else for(o=0;o<s;++o)this.p(a,b+o,p.i(q,r+o))},
j(a){return A.hf(a,"[","]")}}
A.aY.prototype={
P(a,b){var s,r,q,p=A.u(this)
p.h("~(1,2)").a(b)
for(s=this.gN(),s=s.gt(s),p=p.y[1];s.l();){r=s.gm()
q=this.i(0,r)
b.$2(r,q==null?p.a(q):q)}},
gU(){var s=this.gN(),r=A.u(this).h("X<1,2>"),q=A.u(s)
return A.i3(s,q.q(r).h("1(e.E)").a(new A.dI(this)),q.h("e.E"),r)},
gk(a){var s=this.gN()
return s.gk(s)},
gu(a){var s=this.gN()
return s.gu(s)},
j(a){return A.hj(this)},
$ia5:1}
A.dI.prototype={
$1(a){var s=this.a,r=A.u(s)
r.c.a(a)
s=s.i(0,a)
if(s==null)s=r.y[1].a(s)
return new A.X(a,s,r.h("X<1,2>"))},
$S(){return A.u(this.a).h("X<1,2>(1)")}}
A.dJ.prototype={
$2(a,b){var s,r=this.a
if(!r.a)this.b.a+=", "
r.a=!1
r=this.b
s=A.q(a)
r.a=(r.a+=s)+": "
s=A.q(b)
r.a+=s},
$S:11}
A.bn.prototype={
gu(a){return this.a===0},
gJ(a){return this.a!==0},
R(a,b,c){var s=this.$ti
return new A.aR(this,s.q(c).h("1(2)").a(b),s.h("@<1>").q(c).h("aR<1,2>"))},
j(a){return A.hf(this,"{","}")},
G(a,b){return A.i9(this,b,this.$ti.c)},
C(a,b){var s,r,q,p=this
A.ab(b,"index")
s=A.kn(p,p.r,p.$ti.c)
for(r=b;s.l();){if(r===0){q=s.d
return q==null?s.$ti.c.a(q):q}--r}throw A.d(A.dA(b,b-r,p,"index"))},
$ik:1,
$ie:1}
A.ck.prototype={}
A.cD.prototype={}
A.cG.prototype={}
A.bM.prototype={
j(a){var s=A.cJ(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+s}}
A.cS.prototype={
j(a){return"Cyclic error in JSON stringify"}}
A.dE.prototype={
b5(a,b){var s=A.km(a,this.gbO().b,null)
return s},
gbO(){return B.al}}
A.dF.prototype={}
A.ei.prototype={
ba(a){var s,r,q,p,o,n,m=a.length
for(s=this.c,r=0,q=0;q<m;++q){p=a.charCodeAt(q)
if(p>92){if(p>=55296){o=p&64512
if(o===55296){n=q+1
n=!(n<m&&(a.charCodeAt(n)&64512)===56320)}else n=!1
if(!n)if(o===56320){o=q-1
o=!(o>=0&&(a.charCodeAt(o)&64512)===55296)}else o=!1
else o=!0
if(o){if(q>r)s.a+=B.e.Y(a,r,q)
r=q+1
o=A.L(92)
s.a+=o
o=A.L(117)
s.a+=o
o=A.L(100)
s.a+=o
o=p>>>8&15
o=A.L(o<10?48+o:87+o)
s.a+=o
o=p>>>4&15
o=A.L(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.L(o<10?48+o:87+o)
s.a+=o}}continue}if(p<32){if(q>r)s.a+=B.e.Y(a,r,q)
r=q+1
o=A.L(92)
s.a+=o
switch(p){case 8:o=A.L(98)
s.a+=o
break
case 9:o=A.L(116)
s.a+=o
break
case 10:o=A.L(110)
s.a+=o
break
case 12:o=A.L(102)
s.a+=o
break
case 13:o=A.L(114)
s.a+=o
break
default:o=A.L(117)
s.a+=o
o=A.L(48)
s.a=(s.a+=o)+o
o=p>>>4&15
o=A.L(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.L(o<10?48+o:87+o)
s.a+=o
break}}else if(p===34||p===92){if(q>r)s.a+=B.e.Y(a,r,q)
r=q+1
o=A.L(92)
s.a+=o
o=A.L(p)
s.a+=o}}if(r===0)s.a+=a
else if(r<m)s.a+=B.e.Y(a,r,m)},
aq(a){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(a==null?p==null:a===p)throw A.d(new A.cS(a,null))}B.a.n(s,a)},
al(a){var s,r,q,p,o=this
if(o.b9(a))return
o.aq(a)
try{s=o.b.$1(a)
if(!o.b9(s)){q=A.i1(a,null,o.gaW())
throw A.d(q)}q=o.a
if(0>=q.length)return A.a(q,-1)
q.pop()}catch(p){r=A.aC(p)
q=A.i1(a,r,o.gaW())
throw A.d(q)}},
b9(a){var s,r,q=this
if(typeof a=="number"){if(!isFinite(a))return!1
q.c.a+=B.b.j(a)
return!0}else if(a===!0){q.c.a+="true"
return!0}else if(a===!1){q.c.a+="false"
return!0}else if(a==null){q.c.a+="null"
return!0}else if(typeof a=="string"){s=q.c
s.a+='"'
q.ba(a)
s.a+='"'
return!0}else if(t.j.b(a)){q.aq(a)
q.c6(a)
s=q.a
if(0>=s.length)return A.a(s,-1)
s.pop()
return!0}else if(t.G.b(a)){q.aq(a)
r=q.c7(a)
s=q.a
if(0>=s.length)return A.a(s,-1)
s.pop()
return r}else return!1},
c6(a){var s,r,q=this.c
q.a+="["
s=J.ao(a)
if(s.gJ(a)){this.al(s.i(a,0))
for(r=1;r<s.gk(a);++r){q.a+=","
this.al(s.i(a,r))}}q.a+="]"},
c7(a){var s,r,q,p,o,n,m=this,l={}
if(a.gu(a)){m.c.a+="{}"
return!0}s=a.gk(a)*2
r=A.hi(s,null,!1,t.X)
q=l.a=0
l.b=!0
a.P(0,new A.ej(l,r))
if(!l.b)return!1
p=m.c
p.a+="{"
for(o='"';q<s;q+=2,o=',"'){p.a+=o
m.ba(A.an(r[q]))
p.a+='":'
n=q+1
if(!(n<s))return A.a(r,n)
m.al(r[n])}p.a+="}"
return!0}}
A.ej.prototype={
$2(a,b){var s,r
if(typeof a!="string")this.a.b=!1
s=this.b
r=this.a
B.a.p(s,r.a++,a)
B.a.p(s,r.a++,b)},
$S:11}
A.eh.prototype={
gaW(){var s=this.c.a
return s.charCodeAt(0)==0?s:s}}
A.aQ.prototype={
K(a,b){var s
if(b==null)return!1
s=!1
if(b instanceof A.aQ)if(this.a===b.a)s=this.b===b.b
return s},
gv(a){return A.hk(this.a,this.b,B.i,B.i)},
F(a,b){var s
t.dy.a(b)
s=B.c.F(this.a,b.a)
if(s!==0)return s
return B.c.F(this.b,b.b)},
j(a){var s=this,r=A.jJ(A.k9(s)),q=A.cH(A.k7(s)),p=A.cH(A.k3(s)),o=A.cH(A.k4(s)),n=A.cH(A.k6(s)),m=A.cH(A.k8(s)),l=A.hU(A.k5(s)),k=s.b,j=k===0?"":A.hU(k)
return r+"-"+q+"-"+p+" "+o+":"+n+":"+m+"."+l+j+"Z"},
$ia1:1}
A.aE.prototype={
K(a,b){if(b==null)return!1
return b instanceof A.aE&&this.a===b.a},
gv(a){return B.c.gv(this.a)},
F(a,b){return B.c.F(this.a,t.fu.a(b).a)},
j(a){var s,r,q,p=this.a,o=p%36e8,n=B.c.a1(o,6e7)
o%=6e7
s=n<10?"0":""
r=B.c.a1(o,1e6)
q=r<10?"0":""
return""+(p/36e8|0)+":"+s+n+":"+q+r+"."+B.e.bX(B.c.j(o%1e6),6,"0")},
$ia1:1}
A.dd.prototype={
j(a){return this.bt()},
$ihW:1}
A.z.prototype={
gX(){return A.k2(this)}}
A.cy.prototype={
j(a){var s=this.a
if(s!=null)return"Assertion failed: "+A.cJ(s)
return"Assertion failed"}}
A.ax.prototype={}
A.aj.prototype={
gaw(){return"Invalid argument"+(!this.a?"(s)":"")},
gav(){return""},
j(a){var s=this,r=s.c,q=r==null?"":" ("+r+")",p=s.d,o=p==null?"":": "+A.q(p),n=s.gaw()+q+o
if(!s.a)return n
return n+s.gav()+": "+A.cJ(s.gaF())},
gaF(){return this.b}}
A.bY.prototype={
gaF(){return A.iw(this.b)},
gaw(){return"RangeError"},
gav(){var s,r=this.e,q=this.f
if(r==null)s=q!=null?": Not less than or equal to "+A.q(q):""
else if(q==null)s=": Not greater than or equal to "+A.q(r)
else if(q>r)s=": Not in inclusive range "+A.q(r)+".."+A.q(q)
else s=q<r?": Valid value range is empty":": Only valid value is "+A.q(r)
return s}}
A.cL.prototype={
gaF(){return A.D(this.b)},
gaw(){return"RangeError"},
gav(){if(A.D(this.b)<0)return": index must not be negative"
var s=this.f
if(s===0)return": no indices are valid"
return": index should be less than "+s},
gk(a){return this.f}}
A.c2.prototype={
j(a){return"Unsupported operation: "+this.a}}
A.da.prototype={
j(a){return"UnimplementedError: "+this.a}}
A.b0.prototype={
j(a){return"Bad state: "+this.a}}
A.cF.prototype={
j(a){var s=this.a
if(s==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.cJ(s)+"."}}
A.d0.prototype={
j(a){return"Out of Memory"},
gX(){return null},
$iz:1}
A.c1.prototype={
j(a){return"Stack Overflow"},
gX(){return null},
$iz:1}
A.e4.prototype={
j(a){return"Exception: "+this.a}}
A.ak.prototype={
j(a){var s=this.a,r=""!==s?"FormatException: "+s:"FormatException",q=this.b
if(typeof q=="string"){if(q.length>78)q=B.e.Y(q,0,75)+"..."
return r+"\n"+q}else return r}}
A.e.prototype={
R(a,b,c){var s=A.u(this)
return A.i3(this,s.q(c).h("1(e.E)").a(b),s.h("e.E"),c)},
aI(a,b){var s=A.u(this)
return new A.p(this,s.h("i(e.E)").a(b),s.h("p<e.E>"))},
ai(a,b,c,d){var s,r
d.a(b)
A.u(this).q(d).h("1(1,e.E)").a(c)
for(s=this.gt(this),r=b;s.l();)r=c.$2(r,s.gm())
return r},
ah(a,b){var s
A.u(this).h("i(e.E)").a(b)
for(s=this.gt(this);s.l();)if(!b.$1(s.gm()))return!1
return!0},
O(a,b){var s
A.u(this).h("i(e.E)").a(b)
for(s=this.gt(this);s.l();)if(b.$1(s.gm()))return!0
return!1},
b8(a,b){var s=A.u(this).h("e.E")
if(b)s=A.a4(this,s)
else{s=A.a4(this,s)
s.$flags=1
s=s}return s},
gk(a){var s,r=this.gt(this)
for(s=0;r.l();)++s
return s},
gu(a){return!this.gt(this).l()},
gJ(a){return!this.gu(this)},
G(a,b){return A.i9(this,b,A.u(this).h("e.E"))},
C(a,b){var s,r
A.ab(b,"index")
s=this.gt(this)
for(r=b;s.l();){if(r===0)return s.gm();--r}throw A.d(A.dA(b,b-r,this,"index"))},
j(a){return A.jQ(this,"(",")")}}
A.X.prototype={
j(a){return"MapEntry("+A.q(this.a)+": "+A.q(this.b)+")"}}
A.E.prototype={
gv(a){return A.j.prototype.gv.call(this,0)},
j(a){return"null"}}
A.j.prototype={$ij:1,
K(a,b){return this===b},
gv(a){return A.d5(this)},
j(a){return"Instance of '"+A.d6(this)+"'"},
gB(a){return A.lT(this)},
toString(){return this.j(this)}}
A.dk.prototype={
j(a){return""},
$iaH:1}
A.dQ.prototype={
gbN(){var s,r=this.b
if(r==null)r=$.hl.$0()
s=r-this.a
if($.hK()===1000)return s
return B.c.a1(s,1000)}}
A.b1.prototype={
gk(a){return this.a.length},
j(a){var s=this.a
return s.charCodeAt(0)==0?s:s},
$ikf:1}
A.cK.prototype={
j(a){return"Expando:"+this.b}}
A.dK.prototype={
j(a){return"Promise was rejected with a value of `"+(this.a?"undefined":"null")+"`."}}
A.fY.prototype={
$1(a){var s,r,q,p
if(A.iO(a))return a
s=this.a
if(s.af(a))return s.i(0,a)
if(t.G.b(a)){r={}
s.p(0,a,r)
for(s=a.gN(),s=s.gt(s);s.l();){q=s.gm()
r[q]=this.$1(a.i(0,q))}return r}else if(t.V.b(a)){p=[]
s.p(0,a,p)
B.a.ac(p,J.jz(a,this,t.z))
return p}else return a},
$S:12}
A.h6.prototype={
$1(a){return this.a.ad(this.b.h("0/?").a(a))},
$S:7}
A.h7.prototype={
$1(a){if(a==null)return this.a.a3(new A.dK(a===undefined))
return this.a.a3(a)},
$S:7}
A.fI.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h
if(A.iN(a))return a
s=this.a
a.toString
if(s.af(a))return s.i(0,a)
if(a instanceof Date){r=a.getTime()
if(r<-864e13||r>864e13)A.by(A.aa(r,-864e13,864e13,"millisecondsSinceEpoch",null))
A.fH(!0,"isUtc",t.y)
return new A.aQ(r,0,!0)}if(a instanceof RegExp)throw A.d(A.aN("structured clone of RegExp",null))
if(a instanceof Promise)return A.m8(a,t.X)
q=Object.getPrototypeOf(a)
if(q===Object.prototype||q===null){p=t.X
o=A.aq(p,p)
s.p(0,a,o)
n=Object.keys(a)
m=[]
for(s=J.B(n),p=s.gt(n);p.l();)m.push(A.j4(p.gm()))
for(l=0;l<s.gk(n);++l){k=s.i(n,l)
if(!(l<m.length))return A.a(m,l)
j=m[l]
if(k!=null)o.p(0,j,this.$1(a[k]))}return o}if(a instanceof Array){i=a
o=[]
s.p(0,a,o)
h=A.D(a.length)
for(s=J.B(i),l=0;l<h;++l)o.push(this.$1(s.i(i,l)))
return o}return a},
$S:12}
A.b4.prototype={}
A.e1.prototype={}
A.fx.prototype={
$2(a,b){var s,r,q,p
A.D(a)
A.D(b)
s=this.a
r=s.length
if(!(b>=0&&b<r))return A.a(s,b)
q=s[b]
if(!(a>=0&&a<r))return A.a(s,a)
p=B.b.F(q,s[a])
return p!==0?p:B.c.F(a,b)},
$S:36}
A.fy.prototype={
$1(a){var s,r,q
A.D(a)
s=this.a
r=this.b
q=s.length
if(!(r>=0&&r<q))return A.a(s,r)
r=s[r]
if(!(a>=0&&a<q))return A.a(s,a)
return Math.abs(r-s[a])>=0.6*this.c},
$S:22}
A.fz.prototype={
$2(a,b){return B.b.F(A.A(a),A.A(b))},
$S:13}
A.ff.prototype={
$2(a,b){return B.b.F(A.A(a),A.A(b))},
$S:13}
A.f1.prototype={
$2(a,b){var s,r
A.D(a)
A.D(b)
s=this.a
r=s.b
if(b<=r)r=b===r&&a<s.a
else r=!0
if(r){s.b=b
s.a=a}},
$S:14}
A.f2.prototype={
$1(a){var s
A.A(a)
s=this.a.a
return Math.abs(a-s)<=Math.max(2,0.15*s)},
$S:2}
A.fw.prototype={
$1(a){var s=A.ad(a)
return Math.abs(a-s)<0.2*Math.max(s,1)},
$S:2}
A.f7.prototype={
$2(a,b){var s,r,q,p,o,n=A.f([],t.b)
for(s=this.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.y)(s),++q){p=(s[q]-a)/b
o=Math.floor(p)
n.push(Math.abs(p-B.b.E(p-o>=0.5?o+1:o))<0.22)}return n},
$S:21}
A.f4.prototype={
$1(a){return A.cu(a)},
$S:3}
A.f5.prototype={
$1(a){return A.cu(a)},
$S:3}
A.f6.prototype={
$1(a){return A.cu(a)},
$S:3}
A.f8.prototype={
$1(a){var s=a/this.a.a,r=A.ad(s)
return r>=1&&Math.abs(s-r)<0.15},
$S:2}
A.f3.prototype={
$1(a){var s=this.a
return Math.abs(A.A(a)-s)<=0.08*s},
$S:2}
A.eX.prototype={
$1(a){return Math.min(this.b-1,Math.max(0,A.ad((a-this.a.a)/this.c)))},
$S:32}
A.eW.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
t.H.a(a)
s=l.a
r=l.b
q=l.c*l.d
p=l.e
o=J.B(a)
n=p.$1((o.i(a,0)+o.i(a,1))/2)
if(typeof n!=="number")return A.ap(n)
n=q+n
m=r.length
if(n>>>0!==n||n>=m)return A.a(r,n)
if(!s.b4(0,r[n])){p=p.$1(o.i(a,0))
if(typeof p!=="number")return A.ap(p)
p=q+p
if(p>>>0!==p||p>=m)return A.a(r,p)
p=s.b4(0,r[p])
s=p}else s=!0
return s},
$S:8}
A.e3.prototype={}
A.ev.prototype={
$2(a,a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e=f.a,d=new Uint8Array(e),c=f.c,b=Math.min(f.b-c,B.b.H(a0))
for(s=Math.max(0,B.b.A(a)),r=f.f,q=r.length,p=f.r,o=f.w,n=o.length,m=f.d,l=f.e;s<b;++s){k=(c+s)*m+l
for(j=s<p,i=s*e,h=0;h<e;++h){g=k+h
if(!(g>=0&&g<q))return A.a(r,g)
if(r[g]===0)if(j){g=i+h
if(!(g>=0&&g<n))return A.a(o,g)
g=o[g]!==0}else g=!1
else g=!0
if(g){if(!(h<e))return A.a(d,h)
d[h]=1}}}return d},
$S:23}
A.ew.prototype={
$1(a){var s,r,q,p,o
for(s=this.a,r=a.length,q=-1,p=-1,o=0;o<s;++o){if(!(o<r))return A.a(a,o)
if(a[o]!==0){if(q<0)q=o
p=o}}return new A.U(q,p)},
$S:24}
A.ex.prototype={
$3(a,b,c){var s,r,q
for(s=a.length,r=b,q=0;r<=c;++r){if(!(r>=0&&r<s))return A.a(a,r)
q+=a[r]}return q/(c-b+1)},
$S:25}
A.ey.prototype={
$5(a,b,c,d,e){var s,r,q,p,o,n,m,l=this
t.H.a(a)
s=l.b
r=a.length
if(0>=r)return A.a(a,0)
q=a[0]
p=l.c/3
if(1>=r)return A.a(a,1)
o=l.a.$1(s.$2(q+p,a[1]-p))
n=o.a
m=o.b
if(n<0||m-n<3*l.d)return!1
r=l.e
q=r.$3(s.$2(b,c),n,m)
if(typeof q!=="number")return q.am()
if(q>=0.9){s=r.$3(s.$2(d,e),n,m)
if(typeof s!=="number")return s.bc()
s=s<0.5}else s=!1
return s},
$S:26}
A.fv.prototype={
$1(a){var s,r=this
t.dK.a(a)
s=r.a
return a.c>0.85*s&&a.d>0.85*r.b&&A.l3(r.c.a,a,s,r.d)},
$S:27}
A.e2.prototype={}
A.eT.prototype={
$1(a){var s,r,q
for(s=this.a.a,r=0,q=0;r<256;++r){q+=a[r]
if(4*q>=s)return r}return 255},
$S:28}
A.eL.prototype={
$1(a){var s,r,q,p
t.H.a(a)
for(s=a.length,r=this.a,q=0,p=1;p<s;++p)if(Math.abs((a[p]-a[p-1])/r-1)<0.15)++q
return q/(s-1)},
$S:29}
A.eJ.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k=this.a
B.h.D(b,0,k,0)
s=Math.min(this.b-1,B.b.A(a)+3)
for(r=Math.max(0,B.b.A(a)-3),q=this.c,p=q.length,o=b.$flags|0;r<=s;++r){n=r*k
for(m=0;m<k;++m){l=n+m
if(!(l>=0&&l<p))return A.a(q,l)
if(q[l]!==0){o&2&&A.J(b)
if(!(m<b.length))return A.a(b,m)
b[m]=1}}}},
$S:30}
A.eI.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k=this,j=k.a+b
if(j<0||j>=k.b)return!1
for(s=k.c,r=k.d,q=k.e,p=k.b,o=a.length,n=s,m=0;n<r;++n){l=(q+n)*p+j
if(!(l>=0&&l<o))return A.a(a,l)
if(a[l]!==0)++m}return m>=0.7*(r-s)},
$S:31}
A.eE.prototype={
$2(a,b){var s,r,q,p,o=this
for(s=o.b,r=o.c,q=-3;q<=3;++q)if(s.$2(r,a+q))return!0
p=A.ad(1.3*o.a.a)
for(r=o.d,q=-2;q<=p;++q)if(s.$2(r,a+b*q))return!0
return!1},
$S:10}
A.eN.prototype={
$3$thick$tol(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=a.a,a1=a.b,a2=B.b.H(a0-a1)
for(a0=[new A.U(B.b.A(a1)-a2+3,B.b.A(a1)-3),new A.U(B.b.H(a0)+3,B.b.H(a0)+a2-3)],s=-a5,a1=a.r,r=a.f,q=a1.length,p=a.w,o=p.length,n=a.e+a3,m=a.c,l=a.d.x,k=0;k<2;++k){j=a0[k]
i=Math.max(0,m+j.a)
h=Math.min(l,m+j.b)
j=h-i
if(j<3)continue
for(j=0.7*j,g=s;g<=a5;++g){f=n+g
if(f<0||f>=r)continue
for(e=i,d=0,c=0;e<h;++e){b=e*r+f
if(!(b>=0&&b<q))return A.a(a1,b)
if(a1[b]!==0)++d
if(a4){if(!(b<o))return A.a(p,b)
b=p[b]!==0}else b=!1
if(b)++c}if(Math.max(d,c)>=j)return!0}}return!1},
$1(a){return this.$3$thick$tol(a,!1,3)},
$S:33}
A.eB.prototype={
$2(a,a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this,c=B.b.A(d.a),b=B.b.H(d.b)
for(s=Math.max(0,c+4),c=Math.min(d.c,b-4),b=a+3,r=d.r-1,q=a0-3,p=d.w,o=p.length,n=d.x,m=n.length,l=d.d,k=d.e,j=d.f,i=0;s<c;++s){h=(l+s)*k+j
for(g=Math.max(0,b),f=Math.min(r,q);g<=f;++g){e=h+g
if(!(e>=0&&e<o))return A.a(p,e)
if(p[e]===0){if(!(e<m))return A.a(n,e)
e=n[e]!==0}else e=!0
if(e)++i}}return i<8},
$S:10}
A.eF.prototype={
$1(a){var s
t.bW.a(a)
s=J.B(a)
return s.i(a,1)-s.i(a,0)>=0.8*this.a.a},
$S:34}
A.ez.prototype={
$3(a,b,c){var s,r,q,p,o,n,m,l,k,j,i=this,h=Math.min(i.a-1,B.b.A(a)+3)
for(s=i.b,r=i.c,q=i.d,p=i.e,o=s.length,n=b,m=0;n<=c;++n)for(l=Math.max(0,B.b.A(a)-3);l<=h;++l){k=(r+l)*q+p+n
if(!(k>=0&&k<o))return A.a(s,k)
if(s[k]!==0){j=m+1
m=j
break}}return m},
$S:35}
A.eA.prototype={
$2(a2,a3){var s,r,q,p,o,n,m,l,k=this,j=k.a,i=A.ad(0.5*j.a),h=k.d,g=k.e,f=0.7*(h-g),e=k.f,d=k.r,c=k.w,b=k.x,a=e.length,a0=k.c,a1=k.b
for(;;){s=1.3*j.a
r=Math.floor(s)
if(!(i<=B.b.E(s-r>=0.5?r+1:r)))break
A:{q=a2+a3*i
if(q<0||q>=a1)return null
p=Math.min(a0,B.b.H(h))
for(o=Math.max(0,B.b.A(g)),n=0;o<p;++o){s=(d+o)*c+b+q
if(!(s>=0&&s<a))return A.a(e,s)
if(e[s]!==0)++n}if(n<f)break A
m=Math.min(a2,q)
l=Math.max(a2,q)
j=k.y
g=j.$3(g,m,l)
h=j.$3(h,m,l)
return Math.max(A.j2(g),A.j2(h))>=0.5*(l-m)?q:null}++i}return null},
$S:17}
A.eM.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e=f.a,d=A.ad(6*e.a)
for(s=A.ad(0.5*e.a),e=f.b,r=e-1,q=f.r,p=f.w,o=f.x,n=f.f,m=f.c,l=f.d,e+=2,k=f.e,j=null;s<=d;++s){i=a+b*s
if(i<-3||i>e)break
if(!m.$2(l,i)&&!m.$2(k,i))continue
if(!n.$3$thick$tol(i,!0,2))continue
h=Math.max(0,Math.min(a,i))
g=Math.min(r,Math.max(a,i))
if(Math.min(q.$3(p,h,g),q.$3(o,h,g))>=0.7*(g-h))j=i}return j},
$S:17}
A.eK.prototype={
$2(a,b){var s,r,q,p,o,n,m,l=this,k=l.a,j=l.b,i=A.ad(a*k)-j,h=l.c,g=Math.max(0,A.ad(b.a*k)-h),f=Math.min(l.d,A.ad(b.b*k)-h),e=Math.min(l.e-1,i+2)
for(s=Math.max(0,i-2),k=0.7*(f-g),r=l.f,q=l.r,p=r.length;s<=e;++s){for(o=g,n=0;o<f;++o){m=(h+o)*q+j+s
if(!(m>=0&&m<p))return A.a(r,m)
if(r[m]!==0)++n}if(n>=k)return!0}return!1},
$S:37}
A.eO.prototype={
$2(a,b){var s,r,q,p,o,n,m
if(this.a.$2(a,b))return a
s=0.75*this.b
for(r=this.c,q=r.length,p=a,o=0;o<q;++o){n=r[o]
m=Math.abs(n-a)
if(m<s){s=m
p=n}}return p},
$S:38}
A.eG.prototype={
$1(a){var s
t.H.a(a)
s=J.B(a)
return s.i(a,1)-s.i(a,0)>=0.8*this.a},
$S:8}
A.eH.prototype={
$1(a){return t.O.a(a).c.length!==0},
$S:4}
A.eC.prototype={
$1(a){var s,r,q,p,o,n,m,l,k
t.H.a(a)
s=J.B(a)
r=s.i(a,0)
q=s.i(a,1)
s=A.f([r],t.n)
p=this.a
o=this.b
n=A.x(p)
B.a.ac(s,new A.p(p,n.h("i(1)").a(new A.eD(r,o,q)),n.h("p<1>")))
s.push(q)
for(m=0,l=1;l<s.length;++l){p=(s[l]-s[l-1])/o
k=Math.floor(p)
m+=Math.max(1,B.b.E(p-k>=0.5?k+1:k))}return m},
$S:40}
A.eD.prototype={
$1(a){var s
A.A(a)
s=0.3*this.b
return a>this.a+s&&a<this.c-s},
$S:2}
A.fJ.prototype={
$1(a){var s,r=t.u.a(a).b,q=r.length
if(0>=q)return A.a(r,0)
s=r[0]
if(1>=q)return A.a(r,1)
return Math.min(s,r[1])<11},
$S:1}
A.eU.prototype={
$1(a){var s
t.u.a(a)
s=$.hM()
return!J.bz(s.a.get(a),!0)},
$S:1}
A.eV.prototype={
$2(a,b){var s=t.u
s.a(a)
s.a(b)
return b.c.length>a.c.length?b:a},
$S:42}
A.f_.prototype={
$1(a){return B.a.ai(a.c,0,new A.f0(),t.S)},
$S:54}
A.f0.prototype={
$2(a,b){return Math.max(A.D(a),t.O.a(b).d)},
$S:44}
A.eZ.prototype={
$2(a,b){var s=B.a.gM(a.c).a,r=B.a.ga4(a.c).b,q=B.a.gM(b.c)
return Math.min(r,B.a.ga4(b.c).b)-Math.max(s,q.a)>0.5*(r-s)},
$S:45}
A.eY.prototype={
$1(a){var s,r
t.u.a(a)
s=this.a
if(a!==s){r=this.b.$1(a)
if(typeof r!=="number")return r.am()
s=r>=4&&this.c.$2(s,a)}else s=!1
return s},
$S:1}
A.fN.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h=A.f([],t.eA)
for(s=J.ae(this.a),r=a.a,q=a.b;s.l();){p=s.gm()
o=p.c
if(o<r||o>q)continue
if(!B.a.O(a.c,new A.fO(p)))continue
o=$.jp()
n=B.e.ak(p.a)
if(!o.b.test(n))continue
B.a.n(h,new A.U(p.b,A.j6(n)))}if(h.length<5)return!1
B.a.a9(h,new A.fP())
for(s=h.length,m=0,l=1,k=1,j=1;j<s;++j){i=h[j].b-h[j-1].b
if(i===1||i===-1){++m;++l
k=Math.max(k,l)}else l=1}return s>=0.4*a.d&&m>=0.6*(s-1)||k>=10},
$S:4}
A.fO.prototype={
$1(a){var s,r
t.H.a(a)
s=this.a.b
r=J.B(a)
return s>=r.i(a,0)&&s<=r.i(a,1)},
$S:8}
A.fP.prototype={
$2(a,b){var s=t.aH
return B.b.F(s.a(a).a,s.a(b).a)},
$S:46}
A.fM.prototype={
$1(a){return A.cu(a)},
$S:3}
A.h1.prototype={
$1(a){var s
t.O.a(a)
s=this.a
return a.a<=s&&s<=a.b},
$S:4}
A.h2.prototype={
$2(a,b){var s
A.D(a)
A.D(b)
s=this.a
s.a+=b
if(b>s.b){s.b=b
s.c=a}},
$S:14}
A.h3.prototype={
$1(a){return t.O.a(a).f>=1},
$S:4}
A.m.prototype={
bt(){return"DetectValue."+this.b}}
A.cI.prototype={
V(){var s,r,q=t.N,p=A.aq(q,t.i)
for(s=this.a.gU(),s=s.gt(s);s.l();){r=s.gm()
p.p(0,r.a.b,r.b)}return A.Y(["values",p,"script",this.b],q,t.X)}}
A.V.prototype={
V(){var s=this
return A.Y(["y0",s.a,"y1",s.b,"spans",s.c,"cells",s.d,"run",s.e,"num",s.f],t.N,t.z)},
saL(a){this.c=t.cu.a(a)}}
A.r.prototype={
gbL(){var s,r,q,p,o,n,m,l,k,j
for(s=this.c,r=s.length,q=1/0,p=-1/0,o=0;o<s.length;s.length===r||(0,A.y)(s),++o)for(n=s[o].c,m=n.length,l=0;l<n.length;n.length===m||(0,A.y)(n),++l){k=n[l]
j=J.B(k)
if(j.i(k,0)<q)q=j.i(k,0)
if(j.i(k,1)>p)p=j.i(k,1)}return A.f([q,B.a.gM(this.c).a,p,B.a.ga4(this.c).b],t.n)},
V(){var s,r,q,p,o=this,n=A.aq(t.N,t.z)
n.p(0,"id",o.a)
n.p(0,"cell",o.b)
n.p(0,"labelled",o.d)
s=A.f([],t.d)
for(r=o.c,q=r.length,p=0;p<r.length;r.length===q||(0,A.y)(r),++p)s.push(r[p].V())
n.p(0,"rows",s)
s=o.e
if(s!=null)n.p(0,"cols",s)
return n},
sb7(a){this.c=t.eD.a(a)}}
A.d3.prototype={
V(){var s,r=A.f([],t.d)
for(s=J.ae(this.c);s.l();)r.push(s.gm().V())
return A.Y(["w",this.a,"h",this.b,"charts",r],t.N,t.z)}}
A.bW.prototype={}
A.eR.prototype={
$2(a,b){var s,r,q
A.D(a)
t.u.a(b)
s=b.f
r=b.c.length
q=b.d?2:1
return a+1e4*s+r*q},
$S:47}
A.fS.prototype={
$1(a){var s=this
return A.lN(a,s.a,s.b,s.c,s.d,s.e)},
$S:48}
A.b_.prototype={
j(a){return"PdfAnalyzeException: "+this.a}}
A.fE.prototype={
$2$smooth(a3,a4){var s=0,r=A.P(t.x),q,p=this,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
var $async$$2$smooth=A.Q(function(a5,a6){if(a5===1)return A.M(a6,r)
for(;;)switch(s){case 0:a=p.b
a0=p.c
s=3
return A.F(A.h8(a,a0,a3,a4),$async$$2$smooth)
case 3:a1=a6
if(a1==null){q=B.q
s=1
break}o=a1.a
n=p.a
n.b=o[5]
n.a=o[4]
s=4
return A.F(A.lW(a1),$async$$2$smooth)
case 4:m=a6
o=J.B(m)
if(o.ah(m,new A.fF())){q=B.q
s=1
break}s=n.c==null?5:6
break
case 5:a2=n
s=7
return A.F(A.h9(a,a0),$async$$2$smooth)
case 7:a2.c=a6
case 6:a=t.f
l=A.f([],a)
for(a0=o.gt(m),o=t.f9,k=t.L,j=k.h("e.E"),i=-1;a0.l();){h=a0.gm()
g=A.f([],a)
for(h=J.ae(h);h.l();){f=h.gm()
e=n.c
e.toString
d=A.lO(f,e)
if(d!=null){f=n.c
f.toString
g.push(A.m6(d,f))}}c=A.a4(new A.p(g,o.a(new A.fG()),k),j)
b=A.dn(c)
if(b>i){i=b
l=c}}q=l
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$$2$smooth,r)},
$1(a){return this.$2$smooth(a,!0)},
$S:49}
A.fF.prototype={
$1(a){return J.hN(t.x.a(a))},
$S:50}
A.fG.prototype={
$1(a){return t.u.a(a).c.length!==0},
$S:1}
A.fB.prototype={
$1(a){var s,r=t.u.a(a).b
if(1>=r.length)return A.a(r,1)
s=r[1]
r=r[0]
return s/r<=1.6&&r/s<=1.6},
$S:1}
A.fC.prototype={
$1(a){var s,r=t.u.a(a).b,q=r.length
if(0>=q)return A.a(r,0)
s=r[0]
if(1>=q)return A.a(r,1)
return Math.min(s,r[1])<5},
$S:1}
A.fD.prototype={
$1(a){t.u.a(a)
return a.f<a.r},
$S:1}
A.d1.prototype={
gbM(){return this.a.d},
T(a){return this.by(a)},
by(a){var s=0,r=A.P(t.bY),q,p=2,o=[],n=this,m,l,k,j
var $async$T=A.Q(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:if(a<0||a>=n.d){q=null
s=1
break}p=4
s=7
return A.F(n.a.a8("loadPagesProgressively",A.Y(["docHandle",n.b,"pageIndices",A.f([a],t.Y),"loadUnitDuration",0],t.N,t.X)),$async$T)
case 7:m=c
l=t.c.a(m.pages)
l=J.jy(t.B.b(l)?l:new A.af(l,A.x(l).h("af<1,l>")))
q=new A.dh(n,l)
s=1
break
p=2
s=6
break
case 4:p=3
j=o.pop()
q=null
s=1
break
s=6
break
case 3:s=2
break
case 6:case 1:return A.N(q,r)
case 2:return A.M(o.at(-1),r)}})
return A.O($async$T,r)},
a5(a,b){var s=0,r=A.P(t.m),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$a5=A.Q(function(c,d){if(c===1)return A.M(d,r)
for(;;)A:switch(s){case 0:s=3
return A.F(p.T(a),$async$a5)
case 3:e=d
if(e==null)throw A.d(A.bX(p.gbM()?"closed":"unreadable"))
o=e.b
n=A.j1(A.A(o.width),A.A(o.height),b/A.A(o.width))
m=B.b.a6(A.A(o.width)*n)
l=B.b.a6(A.A(o.height)*n)
s=4
return A.F(e.bz(0,0,m,l,m,l,!0),$async$a5)
case 4:k=d
for(o=k.length,j=k.$flags|0,i=0;i<o;i+=4){h=k[i]
g=i+2
if(!(g<o)){q=A.a(k,g)
s=1
break A}f=k[g]
j&2&&A.J(k)
k[i]=f
k[g]=h}q=A.am(new v.G.ImageData(J.jt(B.h.gb3(k)),m))
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$a5,r)}}
A.dh.prototype={
ag(a,b,c,d,e,f,g){var s=0,r=A.P(t.p),q,p=this,o
var $async$ag=A.Q(function(h,i){if(h===1)return A.M(i,r)
for(;;)switch(s){case 0:o=A
s=3
return A.F(p.bA(f,g,e,c,b,a,d),$async$ag)
case 3:q=o.lV(i,e*c)
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$ag,r)},
a_(a,b,c,d,e,f,g,h){var s=0,r=A.P(t.p),q,p=this,o,n,m,l,k,j
var $async$a_=A.Q(function(i,a0){if(i===1)return A.M(a0,r)
for(;;)switch(s){case 0:o=p.a
n=A.D(p.b.pageIndex)
m=g?2:1
l=h?0:16384
k=A
j=t.E
s=3
return A.F(o.a.a8("renderPage",A.Y(["docHandle",o.b,"pageIndex",n,"x",a,"y",b,"width",c,"height",d,"fullWidth",e,"fullHeight",f,"backgroundColor",4294967295,"rotation",0,"annotationRenderingMode",m,"flags",l,"formHandle",o.c],t.N,t.X)),$async$a_)
case 3:q=k.jZ(j.a(a0.imageData),0,null)
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$a_,r)},
bz(a,b,c,d,e,f,g){return this.a_(a,b,c,d,e,f,g,!0)},
bA(a,b,c,d,e,f,g){return this.a_(a,b,c,d,e,f,!1,g)},
aj(){var s=0,r=A.P(t.g5),q,p=this,o,n,m,l,k,j
var $async$aj=A.Q(function(a,b){if(a===1)return A.M(b,r)
for(;;)switch(s){case 0:k=p.a
s=3
return A.F(k.a.a8("loadText",A.Y(["docHandle",k.b,"pageIndex",A.D(p.b.pageIndex)],t.N,t.X)),$async$aj)
case 3:j=b
k=A.an(j.fullText)
o=A.f([],t.eV)
n=t.c.a(j.charRects)
n=J.ae(t.e9.b(n)?n:new A.af(n,A.x(n).h("af<1,n<j?>>")))
m=t.H
while(n.l()){l=n.gm()
o.push(p.bG(m.b(l)?l:new A.af(l,A.x(l).h("af<1,c>"))))}q=new A.U(k,o)
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$aj,r)},
bG(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
t.H.a(a)
s=J.B(a)
r=this.b
q=s.i(a,0)-A.A(r.bbLeft)
p=s.i(a,1)-A.A(r.bbBottom)
o=s.i(a,2)-A.A(r.bbLeft)
n=s.i(a,3)-A.A(r.bbBottom)
m=A.D(r.rotation)&3
s=(m&1)===1
l=s?A.A(r.height):A.A(r.width)
k=s?A.A(r.width):A.A(r.height)
A:{if(1===m){s=new A.az([n,l-q,p,l-o])
break A}if(2===m){s=new A.az([l-o,k-n,l-q,k-p])
break A}if(3===m){s=new A.az([k-p,o,k-n,q])
break A}s=new A.az([q,p,o,n])
break A}s=s.a
j=s[0]
i=s[1]
h=s[2]
g=s[3]
return new A.az([j,A.A(r.height)-i,h,A.A(r.height)-g])}}
A.dm.prototype={
bj(a){var s=this.a
s.onmessage=A.hA(new A.es(this))
s.onerror=A.hA(new A.et(this))},
aJ(a,b,c){var s,r,q,p=this
t.eE.a(b)
if(p.d){s=A.iH(new A.b_("closed"),null)
r=new A.w($.v,t.et)
r.Z(s)
return r}s=++p.c
r=new A.w($.v,t.et)
p.b.p(0,s,new A.b3(r,t.cR))
s=A.fX(A.Y(["id",s,"command",a,"parameters",b],t.N,t.K))
q=c==null?A.f([],t.eO):c
p.a.postMessage(s,q)
return r},
a8(a,b){return this.aJ(a,b,null)},
a2(){var s,r
this.d=!0
this.a.terminate()
for(s=this.b,r=new A.aX(s,s.r,s.e,A.u(s).h("aX<2>"));r.l();)r.d.a3(new A.b_("closed"))
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.aA()}}}
A.es.prototype={
$1(a){var s=A.am(A.am(a).data),r=this.a.b.bZ(0,A.hv(s.id))
if(A.hx(s.status)==="success"){if(r!=null)r.ad(A.am(s.result))}else if(r!=null)r.a3(new A.b_("unreadable"))},
$S:51}
A.et.prototype={
$1(a){A.am(a)
return this.a.a2()},
$S:52}
A.hb.prototype={
$0(){var s=this,r=s.b,q=r.a,p=q.charCodeAt(0)==0?q:q
if(B.e.ak(p).length!==0){q=s.a
B.a.n(s.c,new A.bW(p,(q.e+q.d)/2,(q.c+q.b)/2))}r.a=""
s.a.a=!1},
$S:0}
A.bZ.prototype={
j(a){return this.a}}
A.h_.prototype={
$2(a,b){return A.fo(new A.fZ(t.bm.a(a),A.an(b)),t.m)},
$S:53}
A.fZ.prototype={
$0(){return A.fg(this.a,this.b)},
$S:9}
A.fl.prototype={
$2(a,b){return A.fo(new A.fk(this.a,A.D(a),A.hw(b)),t.X)},
$1(a){return this.$2(a,null)},
$S:55}
A.fk.prototype={
$0(){return A.l4(new A.fh(this.a,this.b,this.c),t.X)},
$S:16}
A.fh.prototype={
$0(){return A.fs(this.a,this.b,A.iU(this.c))},
$S:16}
A.fm.prototype={
$2(a,b){return A.fo(new A.fj(this.a,A.D(a),A.A(b)),t.m)},
$S:57}
A.fj.prototype={
$0(){return this.a.a5(this.b,B.b.a6(this.c))},
$S:9}
A.fn.prototype={
$0(){return A.fo(new A.fi(this.a),t.P)},
$S:58}
A.fi.prototype={
$0(){var s=0,r=A.P(t.P),q,p=this
var $async$$0=A.Q(function(a,b){if(a===1)return A.M(b,r)
for(;;)switch(s){case 0:p.a.a.a2()
q=null
s=1
break
case 1:return A.N(q,r)}})
return A.O($async$$0,r)},
$S:59}
A.ft.prototype={
$1(a){return this.a.a=a},
$S:60}
A.fa.prototype={
$1(a){return this.a.$0()},
$S(){return this.b.h("K<0>(~)")}}
A.fb.prototype={
$1(a){this.a.a(a)},
$S(){return this.a.h("E(0)")}}
A.fc.prototype={
$1(a){},
$S:6}
A.fr.prototype={
$2(a,b){var s=t.g
s.a(a)
s.a(b)
s=this.b
A.jO(this.a,s).a7(new A.fp(a,s),new A.fq(b),t.X)},
$S:61}
A.fp.prototype={
$1(a){return this.a.call(null,this.b.a(a))},
$S(){return this.b.h("j?(0)")}}
A.fq.prototype={
$1(a){var s,r
A.bs(a)
s=v.G.Error
A:{if(a instanceof A.b_){r=a.a
break A}if(a instanceof A.ak){r=a.a
break A}r=A.q(a)
break A}return this.a.call(null,A.am(new s(r)))},
$S:62};(function aliases(){var s=J.aF.prototype
s.bf=s.j
s=A.o.prototype
s.bg=s.an})();(function installTearOffs(){var s=hunkHelpers._static_2,r=hunkHelpers._static_0,q=hunkHelpers._static_1
s(J,"l8","jS",63)
r(A,"ll","k1",19)
q(A,"lG","ki",5)
q(A,"lH","kj",5)
q(A,"lI","kk",5)
r(A,"j0","ly",0)
q(A,"lK","kV",15)
q(A,"lL","kT",43)})();(function inheritance(){var s=hunkHelpers.mixin,r=hunkHelpers.inherit,q=hunkHelpers.inheritMany
r(A.j,null)
q(A.j,[A.hg,J.cM,A.c_,J.bB,A.e,A.bD,A.z,A.dO,A.ar,A.bQ,A.c4,A.c0,A.bF,A.W,A.al,A.bE,A.cd,A.aD,A.dT,A.dL,A.bG,A.cl,A.aY,A.dG,A.bO,A.aX,A.bN,A.cQ,A.ek,A.dl,A.ag,A.df,A.ep,A.en,A.c5,A.cm,A.a0,A.c7,A.b5,A.w,A.dc,A.dj,A.cs,A.cb,A.bn,A.dg,A.b7,A.o,A.cD,A.cG,A.ei,A.aQ,A.aE,A.dd,A.d0,A.c1,A.e4,A.ak,A.X,A.E,A.dk,A.dQ,A.b1,A.cK,A.dK,A.b4,A.e1,A.e3,A.e2,A.cI,A.V,A.r,A.d3,A.bW,A.b_,A.d1,A.dh,A.dm,A.bZ])
q(J.cM,[J.cO,J.bK,J.bL,J.bk,J.bl,J.bj,J.aU])
q(J.bL,[J.aF,J.n,A.aG,A.bT])
q(J.aF,[J.d4,J.bo,J.a2])
r(J.cN,A.c_)
r(J.dD,J.n)
q(J.bj,[J.bJ,J.cP])
q(A.e,[A.aI,A.k,A.as,A.p,A.av,A.cc,A.br])
q(A.aI,[A.aO,A.ct])
r(A.c8,A.aO)
r(A.c6,A.ct)
r(A.af,A.c6)
q(A.z,[A.cT,A.ax,A.cR,A.db,A.d7,A.de,A.bM,A.cy,A.aj,A.c2,A.da,A.b0,A.cF])
q(A.k,[A.Z,A.aS,A.bP,A.dH,A.aW,A.ca])
q(A.Z,[A.b2,A.at])
r(A.aR,A.as)
r(A.bh,A.av)
q(A.al,[A.bq,A.b9])
r(A.U,A.bq)
q(A.b9,[A.az,A.cj])
r(A.aP,A.bE)
q(A.aD,[A.cB,A.cC,A.d9,A.fT,A.fV,A.dZ,A.dY,A.eP,A.ee,A.dI,A.fY,A.h6,A.h7,A.fI,A.fy,A.f2,A.fw,A.f4,A.f5,A.f6,A.f8,A.f3,A.eX,A.eW,A.ew,A.ex,A.ey,A.fv,A.eT,A.eL,A.eN,A.eF,A.ez,A.eG,A.eH,A.eC,A.eD,A.fJ,A.eU,A.f_,A.eY,A.fN,A.fO,A.fM,A.h1,A.h3,A.fS,A.fE,A.fF,A.fG,A.fB,A.fC,A.fD,A.es,A.et,A.fl,A.ft,A.fa,A.fb,A.fc,A.fp,A.fq])
q(A.cB,[A.dM,A.e_,A.e0,A.eo,A.dz,A.e5,A.ea,A.e9,A.e7,A.e6,A.ed,A.ec,A.eb,A.em,A.fu,A.hb,A.fZ,A.fk,A.fh,A.fj,A.fn,A.fi])
r(A.bV,A.ax)
q(A.d9,[A.d8,A.bg])
q(A.aY,[A.aV,A.c9])
q(A.cC,[A.fU,A.eQ,A.fA,A.ef,A.dJ,A.ej,A.fx,A.fz,A.ff,A.f1,A.f7,A.ev,A.eJ,A.eI,A.eE,A.eB,A.eA,A.eM,A.eK,A.eO,A.eV,A.f0,A.eZ,A.fP,A.h2,A.eR,A.h_,A.fm,A.fr])
r(A.aZ,A.aG)
q(A.bT,[A.cU,A.S])
q(A.S,[A.cf,A.ch])
r(A.cg,A.cf)
r(A.bS,A.cg)
r(A.ci,A.ch)
r(A.a6,A.ci)
q(A.bS,[A.cV,A.cW])
q(A.a6,[A.cX,A.bR,A.cY,A.cZ,A.d_,A.bU,A.au])
r(A.cn,A.de)
r(A.b3,A.c7)
r(A.di,A.cs)
r(A.bp,A.c9)
r(A.ck,A.bn)
r(A.ce,A.ck)
r(A.cS,A.bM)
r(A.dE,A.cD)
r(A.dF,A.cG)
r(A.eh,A.ei)
q(A.aj,[A.bY,A.cL])
r(A.m,A.dd)
s(A.ct,A.o)
s(A.cf,A.o)
s(A.cg,A.W)
s(A.ch,A.o)
s(A.ci,A.W)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{b:"int",c:"double",a_:"num",H:"String",i:"bool",E:"Null",h:"List",j:"Object",a5:"Map",l:"JSObject"},mangledNames:{},types:["~()","i(r)","i(c)","i(i)","i(V)","~(~())","E(@)","~(@)","i(h<c>)","K<l>()","i(b,b)","~(j?,j?)","j?(j?)","b(c,c)","~(b,b)","@(@)","K<j?>()","b?(b,b)","E()","b()","E(~())","h<i>(c,c)","i(b)","T(c,c)","+(b,b)(T)","c(T,b,b)","i(h<c>,c,c,c,c)","i(b4)","b(bH)","c(h<c>)","~(c,T)","i(T,b)","b(c)","i(b{thick:i,tol:b})","i(h<b>)","b(c,b,b)","b(b,b)","i(c,V)","c(c,V)","@(@,H)","b(h<c>)","@(H)","r(r,r)","j?(l)","b(b,V)","i(r,r)","b(+(c,b),+(c,b))","b(b,r)","h<h<r>>(T)","K<h<r>>(c{smooth:i})","i(h<r>)","E(l)","~(l)","l(au,H)","b(r)","l(b[l?])","~(b,@)","l(b,c)","l()","K<E>()","~(bZ)","E(a2,a2)","j?(j)","b(@,@)","E(@,aH)","E(j,aH)"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti"),rttc:{"2;":(a,b)=>c=>c instanceof A.U&&a.b(c.a)&&b.b(c.b),"4;":a=>b=>b instanceof A.az&&A.j7(a,b.a),"8;gray,h,ox,oy,pageH,pageW,s,w":a=>b=>b instanceof A.cj&&A.j7(a,b.a)}}
A.kE(v.typeUniverse,JSON.parse('{"a2":"aF","d4":"aF","bo":"aF","mf":"aG","n":{"h":["1"],"k":["1"],"l":[],"e":["1"]},"cO":{"i":[],"t":[]},"bK":{"E":[],"t":[]},"bL":{"l":[]},"aF":{"l":[]},"cN":{"c_":[]},"dD":{"n":["1"],"h":["1"],"k":["1"],"l":[],"e":["1"]},"bB":{"C":["1"]},"bj":{"c":[],"a_":[],"a1":["a_"]},"bJ":{"c":[],"b":[],"a_":[],"a1":["a_"],"t":[]},"cP":{"c":[],"a_":[],"a1":["a_"],"t":[]},"aU":{"H":[],"a1":["H"],"t":[]},"aI":{"e":["2"]},"bD":{"C":["2"]},"aO":{"aI":["1","2"],"e":["2"],"e.E":"2"},"c8":{"aO":["1","2"],"aI":["1","2"],"k":["2"],"e":["2"],"e.E":"2"},"c6":{"o":["2"],"h":["2"],"aI":["1","2"],"k":["2"],"e":["2"]},"af":{"c6":["1","2"],"o":["2"],"h":["2"],"aI":["1","2"],"k":["2"],"e":["2"],"o.E":"2","e.E":"2"},"cT":{"z":[]},"k":{"e":["1"]},"Z":{"k":["1"],"e":["1"]},"b2":{"Z":["1"],"k":["1"],"e":["1"],"e.E":"1","Z.E":"1"},"ar":{"C":["1"]},"as":{"e":["2"],"e.E":"2"},"aR":{"as":["1","2"],"k":["2"],"e":["2"],"e.E":"2"},"bQ":{"C":["2"]},"at":{"Z":["2"],"k":["2"],"e":["2"],"e.E":"2","Z.E":"2"},"p":{"e":["1"],"e.E":"1"},"c4":{"C":["1"]},"av":{"e":["1"],"e.E":"1"},"bh":{"av":["1"],"k":["1"],"e":["1"],"e.E":"1"},"c0":{"C":["1"]},"aS":{"k":["1"],"e":["1"],"e.E":"1"},"bF":{"C":["1"]},"U":{"bq":[],"al":[]},"az":{"b9":[],"al":[]},"cj":{"b9":[],"al":[]},"bE":{"a5":["1","2"]},"aP":{"bE":["1","2"],"a5":["1","2"]},"cc":{"e":["1"],"e.E":"1"},"cd":{"C":["1"]},"bV":{"ax":[],"z":[]},"cR":{"z":[]},"db":{"z":[]},"cl":{"aH":[]},"aD":{"aT":[]},"cB":{"aT":[]},"cC":{"aT":[]},"d9":{"aT":[]},"d8":{"aT":[]},"bg":{"aT":[]},"d7":{"z":[]},"aV":{"aY":["1","2"],"i2":["1","2"],"a5":["1","2"]},"bP":{"k":["1"],"e":["1"],"e.E":"1"},"bO":{"C":["1"]},"dH":{"k":["1"],"e":["1"],"e.E":"1"},"aX":{"C":["1"]},"aW":{"k":["X<1,2>"],"e":["X<1,2>"],"e.E":"X<1,2>"},"bN":{"C":["X<1,2>"]},"bq":{"al":[]},"b9":{"al":[]},"cQ":{"kc":[]},"aZ":{"aG":[],"l":[],"bC":[],"t":[]},"au":{"a6":[],"T":[],"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"],"t":[],"o.E":"b"},"aG":{"l":[],"bC":[],"t":[]},"bT":{"l":[]},"dl":{"bC":[]},"cU":{"he":[],"l":[],"t":[]},"S":{"a3":["1"],"l":[]},"bS":{"o":["c"],"S":["c"],"h":["c"],"a3":["c"],"k":["c"],"l":[],"e":["c"],"W":["c"]},"a6":{"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"]},"cV":{"dx":[],"o":["c"],"S":["c"],"h":["c"],"a3":["c"],"k":["c"],"l":[],"e":["c"],"W":["c"],"t":[],"o.E":"c"},"cW":{"dy":[],"o":["c"],"S":["c"],"h":["c"],"a3":["c"],"k":["c"],"l":[],"e":["c"],"W":["c"],"t":[],"o.E":"c"},"cX":{"a6":[],"dB":[],"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"],"t":[],"o.E":"b"},"bR":{"a6":[],"bH":[],"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"],"t":[],"o.E":"b"},"cY":{"a6":[],"dC":[],"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"],"t":[],"o.E":"b"},"cZ":{"a6":[],"dV":[],"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"],"t":[],"o.E":"b"},"d_":{"a6":[],"dW":[],"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"],"t":[],"o.E":"b"},"bU":{"a6":[],"dX":[],"o":["b"],"S":["b"],"h":["b"],"a3":["b"],"k":["b"],"l":[],"e":["b"],"W":["b"],"t":[],"o.E":"b"},"de":{"z":[]},"cn":{"ax":[],"z":[]},"c5":{"cE":["1"]},"cm":{"C":["1"]},"br":{"e":["1"],"e.E":"1"},"a0":{"z":[]},"c7":{"cE":["1"]},"b3":{"c7":["1"],"cE":["1"]},"w":{"K":["1"]},"cs":{"id":[]},"di":{"cs":[],"id":[]},"c9":{"aY":["1","2"],"a5":["1","2"]},"bp":{"c9":["1","2"],"aY":["1","2"],"a5":["1","2"]},"ca":{"k":["1"],"e":["1"],"e.E":"1"},"cb":{"C":["1"]},"ce":{"bn":["1"],"k":["1"],"e":["1"]},"b7":{"C":["1"]},"aY":{"a5":["1","2"]},"bn":{"k":["1"],"e":["1"]},"ck":{"bn":["1"],"k":["1"],"e":["1"]},"bM":{"z":[]},"cS":{"z":[]},"aQ":{"a1":["aQ"]},"c":{"a_":[],"a1":["a_"]},"aE":{"a1":["aE"]},"b":{"a_":[],"a1":["a_"]},"h":{"k":["1"],"e":["1"]},"a_":{"a1":["a_"]},"H":{"a1":["H"]},"dd":{"hW":[]},"cy":{"z":[]},"ax":{"z":[]},"aj":{"z":[]},"bY":{"z":[]},"cL":{"z":[]},"c2":{"z":[]},"da":{"z":[]},"b0":{"z":[]},"cF":{"z":[]},"d0":{"z":[]},"c1":{"z":[]},"dk":{"aH":[]},"b1":{"kf":[]},"m":{"hW":[]},"dC":{"h":["b"],"k":["b"],"e":["b"]},"T":{"h":["b"],"k":["b"],"e":["b"]},"dX":{"h":["b"],"k":["b"],"e":["b"]},"dB":{"h":["b"],"k":["b"],"e":["b"]},"dV":{"h":["b"],"k":["b"],"e":["b"]},"bH":{"h":["b"],"k":["b"],"e":["b"]},"dW":{"h":["b"],"k":["b"],"e":["b"]},"dx":{"h":["c"],"k":["c"],"e":["c"]},"dy":{"h":["c"],"k":["c"],"e":["c"]}}'))
A.kD(v.typeUniverse,JSON.parse('{"ct":2,"S":1,"ck":1,"cD":2,"cG":2}'))
var u={c:"Error handler must accept one Object or one Object and a StackTrace as arguments, and return a value of the returned future's type"}
var t=(function rtii(){var s=A.aB
return{t:s("a0"),dI:s("bC"),fd:s("he"),u:s("r"),O:s("V"),e8:s("a1<@>"),dn:s("cE<l>"),dy:s("aQ"),a:s("m"),fu:s("aE"),Q:s("k<@>"),C:s("z"),h4:s("dx"),gN:s("dy"),Z:s("aT"),dQ:s("dB"),an:s("bH"),gj:s("dC"),V:s("e<@>"),hb:s("e<b>"),f:s("n<r>"),W:s("n<V>"),eO:s("n<l>"),U:s("n<h<r>>"),r:s("n<h<c>>"),gL:s("n<h<b>>"),J:s("n<a5<H,j>>"),d:s("n<a5<H,@>>"),aX:s("n<a5<H,j?>>"),dH:s("n<aZ>"),e:s("n<bW>"),eA:s("n<+(c,b)>"),eV:s("n<+(c,c,c,c)>"),s:s("n<H>"),h:s("n<T>"),aM:s("n<b4>"),b:s("n<i>"),n:s("n<c>"),w:s("n<@>"),Y:s("n<b>"),c:s("n<j?>"),T:s("bK"),m:s("l"),g:s("a2"),aU:s("a3<@>"),x:s("h<r>"),eD:s("h<V>"),e9:s("h<n<j?>>"),B:s("h<l>"),fg:s("h<h<r>>"),cu:s("h<h<c>>"),D:s("h<bW>"),H:s("h<c>"),j:s("h<@>"),bW:s("h<b>"),G:s("a5<@,@>"),eE:s("a5<H,j?>"),cv:s("a5<j?,j?>"),E:s("aZ"),eB:s("a6"),bm:s("au"),P:s("E"),K:s("j"),dG:s("d1"),d4:s("d3"),gT:s("mg"),bQ:s("+()"),g5:s("+(H,h<+(c,c,c,c)>)"),aH:s("+(c,b)"),l:s("aH"),N:s("H"),dm:s("t"),eK:s("ax"),h7:s("dV"),bv:s("dW"),go:s("dX"),p:s("T"),ak:s("bo"),L:s("p<r>"),bq:s("p<h<c>>"),gc:s("p<i>"),eq:s("p<c>"),cR:s("b3<l>"),dK:s("b4"),et:s("w<l>"),_:s("w<@>"),A:s("bp<j?,j?>"),e4:s("dm"),y:s("i"),f9:s("i(r)"),fO:s("i(h<c>)"),al:s("i(j)"),cZ:s("i(i)"),db:s("i(c)"),i:s("c"),z:s("@"),he:s("@()"),v:s("@(j)"),R:s("@(j,aH)"),S:s("b"),eH:s("K<E>?"),bX:s("l?"),X:s("j?"),cY:s("+(H,h<+(c,c,c,c)>)?"),k:s("+gray,h,ox,oy,pageH,pageW,s,w(T,b,c,c,c,c,c,b)?"),dk:s("H?"),F:s("b5<@,@>?"),br:s("dg?"),bY:s("dh?"),fQ:s("i?"),cD:s("c?"),I:s("b?"),cg:s("a_?"),q:s("a_"),o:s("~"),M:s("~()")}})();(function constants(){var s=hunkHelpers.makeConstList
B.ai=J.cM.prototype
B.a=J.n.prototype
B.c=J.bJ.prototype
B.b=J.bj.prototype
B.e=J.aU.prototype
B.aj=J.a2.prototype
B.ak=J.bL.prototype
B.f=A.bR.prototype
B.h=A.au.prototype
B.u=J.d4.prototype
B.m=J.bo.prototype
B.v=new A.bF(A.aB("bF<0&>"))
B.n=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.w=function() {
  var toStringFunction = Object.prototype.toString;
  function getTag(o) {
    var s = toStringFunction.call(o);
    return s.substring(8, s.length - 1);
  }
  function getUnknownTag(object, tag) {
    if (/^HTML[A-Z].*Element$/.test(tag)) {
      var name = toStringFunction.call(object);
      if (name == "[object Object]") return null;
      return "HTMLElement";
    }
  }
  function getUnknownTagGenericBrowser(object, tag) {
    if (object instanceof HTMLElement) return "HTMLElement";
    return getUnknownTag(object, tag);
  }
  function prototypeForTag(tag) {
    if (typeof window == "undefined") return null;
    if (typeof window[tag] == "undefined") return null;
    var constructor = window[tag];
    if (typeof constructor != "function") return null;
    return constructor.prototype;
  }
  function discriminator(tag) { return null; }
  var isBrowser = typeof HTMLElement == "function";
  return {
    getTag: getTag,
    getUnknownTag: isBrowser ? getUnknownTagGenericBrowser : getUnknownTag,
    prototypeForTag: prototypeForTag,
    discriminator: discriminator };
}
B.B=function(getTagFallback) {
  return function(hooks) {
    if (typeof navigator != "object") return hooks;
    var userAgent = navigator.userAgent;
    if (typeof userAgent != "string") return hooks;
    if (userAgent.indexOf("DumpRenderTree") >= 0) return hooks;
    if (userAgent.indexOf("Chrome") >= 0) {
      function confirm(p) {
        return typeof window == "object" && window[p] && window[p].name == p;
      }
      if (confirm("Window") && confirm("HTMLElement")) return hooks;
    }
    hooks.getTag = getTagFallback;
  };
}
B.x=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.A=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Firefox") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "GeoGeolocation": "Geolocation",
    "Location": "!Location",
    "WorkerMessageEvent": "MessageEvent",
    "XMLDocument": "!Document"};
  function getTagFirefox(o) {
    var tag = getTag(o);
    return quickMap[tag] || tag;
  }
  hooks.getTag = getTagFirefox;
}
B.z=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Trident/") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "HTMLDDElement": "HTMLElement",
    "HTMLDTElement": "HTMLElement",
    "HTMLPhraseElement": "HTMLElement",
    "Position": "Geoposition"
  };
  function getTagIE(o) {
    var tag = getTag(o);
    var newTag = quickMap[tag];
    if (newTag) return newTag;
    if (tag == "Object") {
      if (window.DataView && (o instanceof window.DataView)) return "DataView";
    }
    return tag;
  }
  function prototypeForTagIE(tag) {
    var constructor = window[tag];
    if (constructor == null) return null;
    return constructor.prototype;
  }
  hooks.getTag = getTagIE;
  hooks.prototypeForTag = prototypeForTagIE;
}
B.y=function(hooks) {
  var getTag = hooks.getTag;
  var prototypeForTag = hooks.prototypeForTag;
  function getTagFixed(o) {
    var tag = getTag(o);
    if (tag == "Document") {
      if (!!o.xmlVersion) return "!Document";
      return "!HTMLDocument";
    }
    return tag;
  }
  function prototypeForTagFixed(tag) {
    if (tag == "Document") return null;
    return prototypeForTag(tag);
  }
  hooks.getTag = getTagFixed;
  hooks.prototypeForTag = prototypeForTagFixed;
}
B.o=function(hooks) { return hooks; }

B.p=new A.dE()
B.C=new A.d0()
B.i=new A.dO()
B.d=new A.di()
B.j=new A.dk()
B.t={}
B.an=new A.aP(B.t,[],A.aB("aP<m,c>"))
B.D=new A.cI(B.an,"")
B.ac=new A.aE(0)
B.ad=new A.aE(16e3)
B.ae=new A.ak("\uaddc\uce59\uc774 \ub108\ubb34 \uae38\uc5b4\uc694 (20000\uc790\uae4c\uc9c0)",null)
B.af=new A.ak("script is not a text",null)
B.ag=new A.ak("values is not a map",null)
B.ah=new A.ak("script is too long",null)
B.al=new A.dF(null)
B.k=s([3,1.2],t.n)
B.a4=new A.m(3,2,6,!1,0,"scale")
B.O=new A.m(1.2,0.8,2,!1,1,"coarseScale")
B.a3=new A.m(1.6,1,4,!1,2,"coarseStretch")
B.J=new A.m(5,0,12,!1,3,"denseCell")
B.U=new A.m(5,3,8,!1,4,"denseScale")
B.L=new A.m(8,2,60,!1,5,"lineContrast")
B.a6=new A.m(40,5,120,!1,6,"lineSides")
B.ab=new A.m(4,1,12,!1,7,"lineRun")
B.aa=new A.m(1.5,0,4,!1,8,"crossingGap")
B.N=new A.m(11,0,40,!1,9,"crossingCell")
B.a7=new A.m(0.6,0.3,1,!1,10,"shortLine")
B.R=new A.m(0.5,0,1,!1,11,"symbolLine")
B.Z=new A.m(235,180,254,!1,12,"paper")
B.a9=new A.m(200,60,240,!1,13,"thickLine")
B.E=new A.m(3,1,10,!1,14,"minCell")
B.P=new A.m(40,15,120,!1,15,"maxCell")
B.H=new A.m(0.5,0.2,1,!1,16,"minCellRatio")
B.M=new A.m(2,1,5,!1,17,"maxCellRatio")
B.I=new A.m(0.35,0,1,!1,18,"evenRows")
B.W=new A.m(0.8,0,1,!1,19,"rescuedRows")
B.a8=new A.m(6,0,30,!1,20,"joinGap")
B.K=new A.m(0.3,0,1,!1,21,"edgeRow")
B.a5=new A.m(10,2,60,!0,22,"minChart")
B.a0=new A.m(4,1,20,!0,23,"minStrip")
B.F=new A.m(0.5,0,1,!1,24,"wholeColumns")
B.T=new A.m(0,0,1,!1,25,"evenColumns")
B.Q=new A.m(0.85,0.5,1.1,!1,26,"frameShare")
B.X=new A.m(0.6,0.3,1,!1,27,"labelAgree")
B.S=new A.m(2,1,10,!0,28,"labelCount")
B.a2=new A.m(4,0,15,!1,29,"labelReach")
B.a1=new A.m(0.25,0,1,!1,30,"numberTable")
B.a_=new A.m(4,2,30,!0,31,"areaMinChart")
B.Y=new A.m(1.5,0.5,5,!1,32,"areaMinCell")
B.V=new A.m(2,0.5,5,!1,33,"pageMinCell")
B.G=new A.m(0.6,0,1,!1,34,"pageEvenColumns")
B.l=s([B.a4,B.O,B.a3,B.J,B.U,B.L,B.a6,B.ab,B.aa,B.N,B.a7,B.R,B.Z,B.a9,B.E,B.P,B.H,B.M,B.I,B.W,B.a8,B.K,B.a5,B.a0,B.F,B.T,B.Q,B.X,B.S,B.a2,B.a1,B.a_,B.Y,B.V,B.G],A.aB("n<m>"))
B.q=s([],t.f)
B.r=s([],t.e)
B.am=new A.aP(B.t,[],A.aB("aP<@,@>"))
B.ao=A.ah("bC")
B.ap=A.ah("he")
B.aq=A.ah("dx")
B.ar=A.ah("dy")
B.as=A.ah("dB")
B.at=A.ah("bH")
B.au=A.ah("dC")
B.av=A.ah("j")
B.aw=A.ah("dV")
B.ax=A.ah("dW")
B.ay=A.ah("dX")
B.az=A.ah("T")})();(function staticFields(){$.eg=null
$.a8=A.f([],A.aB("n<j>"))
$.i4=null
$.dN=0
$.hl=A.ll()
$.hR=null
$.hQ=null
$.j5=null
$.j_=null
$.ja=null
$.fL=null
$.fW=null
$.hH=null
$.el=A.f([],A.aB("n<h<j>?>"))
$.bt=null
$.cv=null
$.cw=null
$.hC=!1
$.v=B.d
$.j9=""})();(function lazyInitializers(){var s=hunkHelpers.lazyFinal,r=hunkHelpers.lazy
s($,"me","jd",()=>A.fQ("_$dart_dartClosure"))
s($,"md","dt",()=>A.fQ("_$dart_dartClosure_dartJSInterop"))
s($,"my","jr",()=>A.f([new J.cN()],A.aB("n<c_>")))
s($,"mj","je",()=>A.ay(A.dU({
toString:function(){return"$receiver$"}})))
s($,"mk","jf",()=>A.ay(A.dU({$method$:null,
toString:function(){return"$receiver$"}})))
s($,"ml","jg",()=>A.ay(A.dU(null)))
s($,"mm","jh",()=>A.ay(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(q){return q.message}}()))
s($,"mp","jk",()=>A.ay(A.dU(void 0)))
s($,"mq","jl",()=>A.ay(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(q){return q.message}}()))
s($,"mo","jj",()=>A.ay(A.ib(null)))
s($,"mn","ji",()=>A.ay(function(){try{null.$method$}catch(q){return q.message}}()))
s($,"ms","jn",()=>A.ay(A.ib(void 0)))
s($,"mr","jm",()=>A.ay(function(){try{(void 0).$method$}catch(q){return q.message}}()))
s($,"mt","hL",()=>A.kh())
s($,"mu","du",()=>A.h4(B.av))
s($,"mh","hK",()=>{A.ka()
return $.dN})
s($,"mw","hM",()=>new A.cK(new WeakMap(),"rescued",A.aB("cK<i>")))
s($,"mx","jq",()=>A.i7("^(\\d{1,3})\ub2e8?$"))
s($,"mv","jp",()=>A.i7("^\\d{1,3}$"))
r($,"kO","jo",()=>{var q=new A.w($.v,A.aB("w<~>"))
q.ap(null)
return q})})();(function nativeSupport(){!function(){var s=function(a){var m={}
m[a]=1
return Object.keys(hunkHelpers.convertToFastObject(m))[0]}
v.getIsolateTag=function(a){return s("___dart_"+a+v.isolateTag)}
var r="___dart_isolate_tags_"
var q=Object[r]||(Object[r]=Object.create(null))
var p="_ZxYxX"
for(var o=0;;o++){var n=s(p+"_"+o+"_")
if(!(n in q)){q[n]=1
v.isolateTag=n
break}}v.dispatchPropertyName=v.getIsolateTag("dispatch_record")}()
hunkHelpers.setOrUpdateInterceptorsByTag({SharedArrayBuffer:A.aG,ArrayBuffer:A.aZ,ArrayBufferView:A.bT,DataView:A.cU,Float32Array:A.cV,Float64Array:A.cW,Int16Array:A.cX,Int32Array:A.bR,Int8Array:A.cY,Uint16Array:A.cZ,Uint32Array:A.d_,Uint8ClampedArray:A.bU,CanvasPixelArray:A.bU,Uint8Array:A.au})
hunkHelpers.setOrUpdateLeafTags({SharedArrayBuffer:true,ArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.S.$nativeSuperclassTag="ArrayBufferView"
A.cf.$nativeSuperclassTag="ArrayBufferView"
A.cg.$nativeSuperclassTag="ArrayBufferView"
A.bS.$nativeSuperclassTag="ArrayBufferView"
A.ch.$nativeSuperclassTag="ArrayBufferView"
A.ci.$nativeSuperclassTag="ArrayBufferView"
A.a6.$nativeSuperclassTag="ArrayBufferView"})()
Function.prototype.$0=function(){return this()}
Function.prototype.$1=function(a){return this(a)}
Function.prototype.$2=function(a,b){return this(a,b)}
Function.prototype.$3=function(a,b,c){return this(a,b,c)}
Function.prototype.$4=function(a,b,c,d){return this(a,b,c,d)}
Function.prototype.$1$1=function(a){return this(a)}
Function.prototype.$1$2=function(a,b){return this(a,b)}
Function.prototype.$5=function(a,b,c,d,e){return this(a,b,c,d,e)}
convertAllToFastObject(w)
convertToFastObject($);(function(a){if(typeof document==="undefined"){a(null)
return}if(typeof document.currentScript!="undefined"){a(document.currentScript)
return}var s=document.scripts
function onLoad(b){for(var q=0;q<s.length;++q){s[q].removeEventListener("load",onLoad,false)}a(b.target)}for(var r=0;r<s.length;++r){s[r].addEventListener("load",onLoad,false)}})(function(a){v.currentScript=a
var s=A.m4
if(typeof dartMainRunner==="function"){dartMainRunner(s,[])}else{s([])}})})()