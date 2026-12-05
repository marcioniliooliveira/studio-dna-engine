(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))s(l);new MutationObserver(l=>{for(const u of l)if(u.type==="childList")for(const h of u.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&s(h)}).observe(document,{childList:!0,subtree:!0});function i(l){const u={};return l.integrity&&(u.integrity=l.integrity),l.referrerPolicy&&(u.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?u.credentials="include":l.crossOrigin==="anonymous"?u.credentials="omit":u.credentials="same-origin",u}function s(l){if(l.ep)return;l.ep=!0;const u=i(l);fetch(l.href,u)}})();var Yf={exports:{}},wo={};var pv;function uA(){if(pv)return wo;pv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(s,l,u){var h=null;if(u!==void 0&&(h=""+u),l.key!==void 0&&(h=""+l.key),"key"in l){u={};for(var d in l)d!=="key"&&(u[d]=l[d])}else u=l;return l=u.ref,{$$typeof:o,type:s,key:h,ref:l!==void 0?l:null,props:u}}return wo.Fragment=e,wo.jsx=i,wo.jsxs=i,wo}var mv;function fA(){return mv||(mv=1,Yf.exports=uA()),Yf.exports}var xt=fA(),Qf={exports:{}},le={};var gv;function hA(){if(gv)return le;gv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),u=Symbol.for("react.consumer"),h=Symbol.for("react.context"),d=Symbol.for("react.forward_ref"),p=Symbol.for("react.suspense"),m=Symbol.for("react.memo"),v=Symbol.for("react.lazy"),S=Symbol.for("react.activity"),A=Symbol.iterator;function M(z){return z===null||typeof z!="object"?null:(z=A&&z[A]||z["@@iterator"],typeof z=="function"?z:null)}var R={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},D=Object.assign,y={};function x(z,$,Et){this.props=z,this.context=$,this.refs=y,this.updater=Et||R}x.prototype.isReactComponent={},x.prototype.setState=function(z,$){if(typeof z!="object"&&typeof z!="function"&&z!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,z,$,"setState")},x.prototype.forceUpdate=function(z){this.updater.enqueueForceUpdate(this,z,"forceUpdate")};function G(){}G.prototype=x.prototype;function P(z,$,Et){this.props=z,this.context=$,this.refs=y,this.updater=Et||R}var L=P.prototype=new G;L.constructor=P,D(L,x.prototype),L.isPureReactComponent=!0;var j=Array.isArray;function N(){}var F={H:null,A:null,T:null,S:null},X=Object.prototype.hasOwnProperty;function U(z,$,Et){var Q=Et.ref;return{$$typeof:o,type:z,key:$,ref:Q!==void 0?Q:null,props:Et}}function w(z,$){return U(z.type,$,z.props)}function V(z){return typeof z=="object"&&z!==null&&z.$$typeof===o}function ot(z){var $={"=":"=0",":":"=2"};return"$"+z.replace(/[=:]/g,function(Et){return $[Et]})}var tt=/\/+/g;function lt(z,$){return typeof z=="object"&&z!==null&&z.key!=null?ot(""+z.key):$.toString(36)}function vt(z){switch(z.status){case"fulfilled":return z.value;case"rejected":throw z.reason;default:switch(typeof z.status=="string"?z.then(N,N):(z.status="pending",z.then(function($){z.status==="pending"&&(z.status="fulfilled",z.value=$)},function($){z.status==="pending"&&(z.status="rejected",z.reason=$)})),z.status){case"fulfilled":return z.value;case"rejected":throw z.reason}}throw z}function B(z,$,Et,Q,ft){var Ct=typeof z;(Ct==="undefined"||Ct==="boolean")&&(z=null);var Tt=!1;if(z===null)Tt=!0;else switch(Ct){case"bigint":case"string":case"number":Tt=!0;break;case"object":switch(z.$$typeof){case o:case e:Tt=!0;break;case v:return Tt=z._init,B(Tt(z._payload),$,Et,Q,ft)}}if(Tt)return ft=ft(z),Tt=Q===""?"."+lt(z,0):Q,j(ft)?(Et="",Tt!=null&&(Et=Tt.replace(tt,"$&/")+"/"),B(ft,$,Et,"",function(_t){return _t})):ft!=null&&(V(ft)&&(ft=w(ft,Et+(ft.key==null||z&&z.key===ft.key?"":(""+ft.key).replace(tt,"$&/")+"/")+Tt)),$.push(ft)),1;Tt=0;var Bt=Q===""?".":Q+":";if(j(z))for(var Zt=0;Zt<z.length;Zt++)Q=z[Zt],Ct=Bt+lt(Q,Zt),Tt+=B(Q,$,Et,Ct,ft);else if(Zt=M(z),typeof Zt=="function")for(z=Zt.call(z),Zt=0;!(Q=z.next()).done;)Q=Q.value,Ct=Bt+lt(Q,Zt++),Tt+=B(Q,$,Et,Ct,ft);else if(Ct==="object"){if(typeof z.then=="function")return B(vt(z),$,Et,Q,ft);throw $=String(z),Error("Objects are not valid as a React child (found: "+($==="[object Object]"?"object with keys {"+Object.keys(z).join(", ")+"}":$)+"). If you meant to render a collection of children, use an array instead.")}return Tt}function J(z,$,Et){if(z==null)return z;var Q=[],ft=0;return B(z,Q,"","",function(Ct){return $.call(Et,Ct,ft++)}),Q}function W(z){if(z._status===-1){var $=z._result;$=$(),$.then(function(Et){(z._status===0||z._status===-1)&&(z._status=1,z._result=Et)},function(Et){(z._status===0||z._status===-1)&&(z._status=2,z._result=Et)}),z._status===-1&&(z._status=0,z._result=$)}if(z._status===1)return z._result.default;throw z._result}var mt=typeof reportError=="function"?reportError:function(z){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var $=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof z=="object"&&z!==null&&typeof z.message=="string"?String(z.message):String(z),error:z});if(!window.dispatchEvent($))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",z);return}console.error(z)},Mt={map:J,forEach:function(z,$,Et){J(z,function(){$.apply(this,arguments)},Et)},count:function(z){var $=0;return J(z,function(){$++}),$},toArray:function(z){return J(z,function($){return $})||[]},only:function(z){if(!V(z))throw Error("React.Children.only expected to receive a single React element child.");return z}};return le.Activity=S,le.Children=Mt,le.Component=x,le.Fragment=i,le.Profiler=l,le.PureComponent=P,le.StrictMode=s,le.Suspense=p,le.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=F,le.__COMPILER_RUNTIME={__proto__:null,c:function(z){return F.H.useMemoCache(z)}},le.cache=function(z){return function(){return z.apply(null,arguments)}},le.cacheSignal=function(){return null},le.cloneElement=function(z,$,Et){if(z==null)throw Error("The argument must be a React element, but you passed "+z+".");var Q=D({},z.props),ft=z.key;if($!=null)for(Ct in $.key!==void 0&&(ft=""+$.key),$)!X.call($,Ct)||Ct==="key"||Ct==="__self"||Ct==="__source"||Ct==="ref"&&$.ref===void 0||(Q[Ct]=$[Ct]);var Ct=arguments.length-2;if(Ct===1)Q.children=Et;else if(1<Ct){for(var Tt=Array(Ct),Bt=0;Bt<Ct;Bt++)Tt[Bt]=arguments[Bt+2];Q.children=Tt}return U(z.type,ft,Q)},le.createContext=function(z){return z={$$typeof:h,_currentValue:z,_currentValue2:z,_threadCount:0,Provider:null,Consumer:null},z.Provider=z,z.Consumer={$$typeof:u,_context:z},z},le.createElement=function(z,$,Et){var Q,ft={},Ct=null;if($!=null)for(Q in $.key!==void 0&&(Ct=""+$.key),$)X.call($,Q)&&Q!=="key"&&Q!=="__self"&&Q!=="__source"&&(ft[Q]=$[Q]);var Tt=arguments.length-2;if(Tt===1)ft.children=Et;else if(1<Tt){for(var Bt=Array(Tt),Zt=0;Zt<Tt;Zt++)Bt[Zt]=arguments[Zt+2];ft.children=Bt}if(z&&z.defaultProps)for(Q in Tt=z.defaultProps,Tt)ft[Q]===void 0&&(ft[Q]=Tt[Q]);return U(z,Ct,ft)},le.createRef=function(){return{current:null}},le.forwardRef=function(z){return{$$typeof:d,render:z}},le.isValidElement=V,le.lazy=function(z){return{$$typeof:v,_payload:{_status:-1,_result:z},_init:W}},le.memo=function(z,$){return{$$typeof:m,type:z,compare:$===void 0?null:$}},le.startTransition=function(z){var $=F.T,Et={};F.T=Et;try{var Q=z(),ft=F.S;ft!==null&&ft(Et,Q),typeof Q=="object"&&Q!==null&&typeof Q.then=="function"&&Q.then(N,mt)}catch(Ct){mt(Ct)}finally{$!==null&&Et.types!==null&&($.types=Et.types),F.T=$}},le.unstable_useCacheRefresh=function(){return F.H.useCacheRefresh()},le.use=function(z){return F.H.use(z)},le.useActionState=function(z,$,Et){return F.H.useActionState(z,$,Et)},le.useCallback=function(z,$){return F.H.useCallback(z,$)},le.useContext=function(z){return F.H.useContext(z)},le.useDebugValue=function(){},le.useDeferredValue=function(z,$){return F.H.useDeferredValue(z,$)},le.useEffect=function(z,$){return F.H.useEffect(z,$)},le.useEffectEvent=function(z){return F.H.useEffectEvent(z)},le.useId=function(){return F.H.useId()},le.useImperativeHandle=function(z,$,Et){return F.H.useImperativeHandle(z,$,Et)},le.useInsertionEffect=function(z,$){return F.H.useInsertionEffect(z,$)},le.useLayoutEffect=function(z,$){return F.H.useLayoutEffect(z,$)},le.useMemo=function(z,$){return F.H.useMemo(z,$)},le.useOptimistic=function(z,$){return F.H.useOptimistic(z,$)},le.useReducer=function(z,$,Et){return F.H.useReducer(z,$,Et)},le.useRef=function(z){return F.H.useRef(z)},le.useState=function(z){return F.H.useState(z)},le.useSyncExternalStore=function(z,$,Et){return F.H.useSyncExternalStore(z,$,Et)},le.useTransition=function(){return F.H.useTransition()},le.version="19.2.8",le}var vv;function Ad(){return vv||(vv=1,Qf.exports=hA()),Qf.exports}var ve=Ad(),Jf={exports:{}},Do={},Zf={exports:{}},_f={};var xv;function dA(){return xv||(xv=1,(function(o){function e(B,J){var W=B.length;B.push(J);t:for(;0<W;){var mt=W-1>>>1,Mt=B[mt];if(0<l(Mt,J))B[mt]=J,B[W]=Mt,W=mt;else break t}}function i(B){return B.length===0?null:B[0]}function s(B){if(B.length===0)return null;var J=B[0],W=B.pop();if(W!==J){B[0]=W;t:for(var mt=0,Mt=B.length,z=Mt>>>1;mt<z;){var $=2*(mt+1)-1,Et=B[$],Q=$+1,ft=B[Q];if(0>l(Et,W))Q<Mt&&0>l(ft,Et)?(B[mt]=ft,B[Q]=W,mt=Q):(B[mt]=Et,B[$]=W,mt=$);else if(Q<Mt&&0>l(ft,W))B[mt]=ft,B[Q]=W,mt=Q;else break t}}return J}function l(B,J){var W=B.sortIndex-J.sortIndex;return W!==0?W:B.id-J.id}if(o.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var u=performance;o.unstable_now=function(){return u.now()}}else{var h=Date,d=h.now();o.unstable_now=function(){return h.now()-d}}var p=[],m=[],v=1,S=null,A=3,M=!1,R=!1,D=!1,y=!1,x=typeof setTimeout=="function"?setTimeout:null,G=typeof clearTimeout=="function"?clearTimeout:null,P=typeof setImmediate<"u"?setImmediate:null;function L(B){for(var J=i(m);J!==null;){if(J.callback===null)s(m);else if(J.startTime<=B)s(m),J.sortIndex=J.expirationTime,e(p,J);else break;J=i(m)}}function j(B){if(D=!1,L(B),!R)if(i(p)!==null)R=!0,N||(N=!0,ot());else{var J=i(m);J!==null&&vt(j,J.startTime-B)}}var N=!1,F=-1,X=5,U=-1;function w(){return y?!0:!(o.unstable_now()-U<X)}function V(){if(y=!1,N){var B=o.unstable_now();U=B;var J=!0;try{t:{R=!1,D&&(D=!1,G(F),F=-1),M=!0;var W=A;try{e:{for(L(B),S=i(p);S!==null&&!(S.expirationTime>B&&w());){var mt=S.callback;if(typeof mt=="function"){S.callback=null,A=S.priorityLevel;var Mt=mt(S.expirationTime<=B);if(B=o.unstable_now(),typeof Mt=="function"){S.callback=Mt,L(B),J=!0;break e}S===i(p)&&s(p),L(B)}else s(p);S=i(p)}if(S!==null)J=!0;else{var z=i(m);z!==null&&vt(j,z.startTime-B),J=!1}}break t}finally{S=null,A=W,M=!1}J=void 0}}finally{J?ot():N=!1}}}var ot;if(typeof P=="function")ot=function(){P(V)};else if(typeof MessageChannel<"u"){var tt=new MessageChannel,lt=tt.port2;tt.port1.onmessage=V,ot=function(){lt.postMessage(null)}}else ot=function(){x(V,0)};function vt(B,J){F=x(function(){B(o.unstable_now())},J)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(B){B.callback=null},o.unstable_forceFrameRate=function(B){0>B||125<B?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):X=0<B?Math.floor(1e3/B):5},o.unstable_getCurrentPriorityLevel=function(){return A},o.unstable_next=function(B){switch(A){case 1:case 2:case 3:var J=3;break;default:J=A}var W=A;A=J;try{return B()}finally{A=W}},o.unstable_requestPaint=function(){y=!0},o.unstable_runWithPriority=function(B,J){switch(B){case 1:case 2:case 3:case 4:case 5:break;default:B=3}var W=A;A=B;try{return J()}finally{A=W}},o.unstable_scheduleCallback=function(B,J,W){var mt=o.unstable_now();switch(typeof W=="object"&&W!==null?(W=W.delay,W=typeof W=="number"&&0<W?mt+W:mt):W=mt,B){case 1:var Mt=-1;break;case 2:Mt=250;break;case 5:Mt=1073741823;break;case 4:Mt=1e4;break;default:Mt=5e3}return Mt=W+Mt,B={id:v++,callback:J,priorityLevel:B,startTime:W,expirationTime:Mt,sortIndex:-1},W>mt?(B.sortIndex=W,e(m,B),i(p)===null&&B===i(m)&&(D?(G(F),F=-1):D=!0,vt(j,W-mt))):(B.sortIndex=Mt,e(p,B),R||M||(R=!0,N||(N=!0,ot()))),B},o.unstable_shouldYield=w,o.unstable_wrapCallback=function(B){var J=A;return function(){var W=A;A=J;try{return B.apply(this,arguments)}finally{A=W}}}})(_f)),_f}var Sv;function pA(){return Sv||(Sv=1,Zf.exports=dA()),Zf.exports}var $f={exports:{}},Rn={};var Av;function mA(){if(Av)return Rn;Av=1;var o=Ad();function e(p){var m="https://react.dev/errors/"+p;if(1<arguments.length){m+="?args[]="+encodeURIComponent(arguments[1]);for(var v=2;v<arguments.length;v++)m+="&args[]="+encodeURIComponent(arguments[v])}return"Minified React error #"+p+"; visit "+m+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var s={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal");function u(p,m,v){var S=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:S==null?null:""+S,children:p,containerInfo:m,implementation:v}}var h=o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function d(p,m){if(p==="font")return"";if(typeof m=="string")return m==="use-credentials"?m:""}return Rn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=s,Rn.createPortal=function(p,m){var v=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!m||m.nodeType!==1&&m.nodeType!==9&&m.nodeType!==11)throw Error(e(299));return u(p,m,null,v)},Rn.flushSync=function(p){var m=h.T,v=s.p;try{if(h.T=null,s.p=2,p)return p()}finally{h.T=m,s.p=v,s.d.f()}},Rn.preconnect=function(p,m){typeof p=="string"&&(m?(m=m.crossOrigin,m=typeof m=="string"?m==="use-credentials"?m:"":void 0):m=null,s.d.C(p,m))},Rn.prefetchDNS=function(p){typeof p=="string"&&s.d.D(p)},Rn.preinit=function(p,m){if(typeof p=="string"&&m&&typeof m.as=="string"){var v=m.as,S=d(v,m.crossOrigin),A=typeof m.integrity=="string"?m.integrity:void 0,M=typeof m.fetchPriority=="string"?m.fetchPriority:void 0;v==="style"?s.d.S(p,typeof m.precedence=="string"?m.precedence:void 0,{crossOrigin:S,integrity:A,fetchPriority:M}):v==="script"&&s.d.X(p,{crossOrigin:S,integrity:A,fetchPriority:M,nonce:typeof m.nonce=="string"?m.nonce:void 0})}},Rn.preinitModule=function(p,m){if(typeof p=="string")if(typeof m=="object"&&m!==null){if(m.as==null||m.as==="script"){var v=d(m.as,m.crossOrigin);s.d.M(p,{crossOrigin:v,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0})}}else m==null&&s.d.M(p)},Rn.preload=function(p,m){if(typeof p=="string"&&typeof m=="object"&&m!==null&&typeof m.as=="string"){var v=m.as,S=d(v,m.crossOrigin);s.d.L(p,v,{crossOrigin:S,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,type:typeof m.type=="string"?m.type:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0,referrerPolicy:typeof m.referrerPolicy=="string"?m.referrerPolicy:void 0,imageSrcSet:typeof m.imageSrcSet=="string"?m.imageSrcSet:void 0,imageSizes:typeof m.imageSizes=="string"?m.imageSizes:void 0,media:typeof m.media=="string"?m.media:void 0})}},Rn.preloadModule=function(p,m){if(typeof p=="string")if(m){var v=d(m.as,m.crossOrigin);s.d.m(p,{as:typeof m.as=="string"&&m.as!=="script"?m.as:void 0,crossOrigin:v,integrity:typeof m.integrity=="string"?m.integrity:void 0})}else s.d.m(p)},Rn.requestFormReset=function(p){s.d.r(p)},Rn.unstable_batchedUpdates=function(p,m){return p(m)},Rn.useFormState=function(p,m,v){return h.H.useFormState(p,m,v)},Rn.useFormStatus=function(){return h.H.useHostTransitionStatus()},Rn.version="19.2.8",Rn}var yv;function gA(){if(yv)return $f.exports;yv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),$f.exports=mA(),$f.exports}var Mv;function vA(){if(Mv)return Do;Mv=1;var o=pA(),e=Ad(),i=gA();function s(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function u(t){var n=t,a=t;if(t.alternate)for(;n.return;)n=n.return;else{t=n;do n=t,(n.flags&4098)!==0&&(a=n.return),t=n.return;while(t)}return n.tag===3?a:null}function h(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function d(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function p(t){if(u(t)!==t)throw Error(s(188))}function m(t){var n=t.alternate;if(!n){if(n=u(t),n===null)throw Error(s(188));return n!==t?null:t}for(var a=t,r=n;;){var c=a.return;if(c===null)break;var f=c.alternate;if(f===null){if(r=c.return,r!==null){a=r;continue}break}if(c.child===f.child){for(f=c.child;f;){if(f===a)return p(c),t;if(f===r)return p(c),n;f=f.sibling}throw Error(s(188))}if(a.return!==r.return)a=c,r=f;else{for(var g=!1,T=c.child;T;){if(T===a){g=!0,a=c,r=f;break}if(T===r){g=!0,r=c,a=f;break}T=T.sibling}if(!g){for(T=f.child;T;){if(T===a){g=!0,a=f,r=c;break}if(T===r){g=!0,r=f,a=c;break}T=T.sibling}if(!g)throw Error(s(189))}}if(a.alternate!==r)throw Error(s(190))}if(a.tag!==3)throw Error(s(188));return a.stateNode.current===a?t:n}function v(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=v(t),n!==null)return n;t=t.sibling}return null}var S=Object.assign,A=Symbol.for("react.element"),M=Symbol.for("react.transitional.element"),R=Symbol.for("react.portal"),D=Symbol.for("react.fragment"),y=Symbol.for("react.strict_mode"),x=Symbol.for("react.profiler"),G=Symbol.for("react.consumer"),P=Symbol.for("react.context"),L=Symbol.for("react.forward_ref"),j=Symbol.for("react.suspense"),N=Symbol.for("react.suspense_list"),F=Symbol.for("react.memo"),X=Symbol.for("react.lazy"),U=Symbol.for("react.activity"),w=Symbol.for("react.memo_cache_sentinel"),V=Symbol.iterator;function ot(t){return t===null||typeof t!="object"?null:(t=V&&t[V]||t["@@iterator"],typeof t=="function"?t:null)}var tt=Symbol.for("react.client.reference");function lt(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===tt?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case D:return"Fragment";case x:return"Profiler";case y:return"StrictMode";case j:return"Suspense";case N:return"SuspenseList";case U:return"Activity"}if(typeof t=="object")switch(t.$$typeof){case R:return"Portal";case P:return t.displayName||"Context";case G:return(t._context.displayName||"Context")+".Consumer";case L:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case F:return n=t.displayName||null,n!==null?n:lt(t.type)||"Memo";case X:n=t._payload,t=t._init;try{return lt(t(n))}catch{}}return null}var vt=Array.isArray,B=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,J=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,W={pending:!1,data:null,method:null,action:null},mt=[],Mt=-1;function z(t){return{current:t}}function $(t){0>Mt||(t.current=mt[Mt],mt[Mt]=null,Mt--)}function Et(t,n){Mt++,mt[Mt]=t.current,t.current=n}var Q=z(null),ft=z(null),Ct=z(null),Tt=z(null);function Bt(t,n){switch(Et(Ct,n),Et(ft,t),Et(Q,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?Fg(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=Fg(n),t=Ig(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}$(Q),Et(Q,t)}function Zt(){$(Q),$(ft),$(Ct)}function _t(t){t.memoizedState!==null&&Et(Tt,t);var n=Q.current,a=Ig(n,t.type);n!==a&&(Et(ft,t),Et(Q,a))}function Se(t){ft.current===t&&($(Q),$(ft)),Tt.current===t&&($(Tt),To._currentValue=W)}var ze,ce;function C(t){if(ze===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);ze=n&&n[1]||"",ce=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+ze+t+ce}var St=!1;function Qt(t,n){if(!t||St)return"";St=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(n){var pt=function(){throw Error()};if(Object.defineProperty(pt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(pt,[])}catch(rt){var nt=rt}Reflect.construct(t,[],pt)}else{try{pt.call()}catch(rt){nt=rt}t.call(pt.prototype)}}else{try{throw Error()}catch(rt){nt=rt}(pt=t())&&typeof pt.catch=="function"&&pt.catch(function(){})}}catch(rt){if(rt&&nt&&typeof rt.stack=="string")return[rt.stack,nt.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var c=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,"name");c&&c.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=r.DetermineComponentFrameRoot(),g=f[0],T=f[1];if(g&&T){var I=g.split(`
`),_=T.split(`
`);for(c=r=0;r<I.length&&!I[r].includes("DetermineComponentFrameRoot");)r++;for(;c<_.length&&!_[c].includes("DetermineComponentFrameRoot");)c++;if(r===I.length||c===_.length)for(r=I.length-1,c=_.length-1;1<=r&&0<=c&&I[r]!==_[c];)c--;for(;1<=r&&0<=c;r--,c--)if(I[r]!==_[c]){if(r!==1||c!==1)do if(r--,c--,0>c||I[r]!==_[c]){var ut=`
`+I[r].replace(" at new "," at ");return t.displayName&&ut.includes("<anonymous>")&&(ut=ut.replace("<anonymous>",t.displayName)),ut}while(1<=r&&0<=c);break}}}finally{St=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?C(a):""}function fe(t,n){switch(t.tag){case 26:case 27:case 5:return C(t.type);case 16:return C("Lazy");case 13:return t.child!==n&&n!==null?C("Suspense Fallback"):C("Suspense");case 19:return C("SuspenseList");case 0:case 15:return Qt(t.type,!1);case 11:return Qt(t.type.render,!1);case 1:return Qt(t.type,!0);case 31:return C("Activity");default:return""}}function Dt(t){try{var n="",a=null;do n+=fe(t,a),a=t,t=t.return;while(t);return n}catch(r){return`
Error generating stack: `+r.message+`
`+r.stack}}var ae=Object.prototype.hasOwnProperty,jt=o.unstable_scheduleCallback,se=o.unstable_cancelCallback,en=o.unstable_shouldYield,O=o.unstable_requestPaint,E=o.unstable_now,et=o.unstable_getCurrentPriorityLevel,dt=o.unstable_ImmediatePriority,At=o.unstable_UserBlockingPriority,ct=o.unstable_NormalPriority,Wt=o.unstable_LowPriority,Lt=o.unstable_IdlePriority,qt=o.log,Kt=o.unstable_setDisableYieldValue,yt=null,Ut=null;function Yt(t){if(typeof qt=="function"&&Kt(t),Ut&&typeof Ut.setStrictMode=="function")try{Ut.setStrictMode(yt,t)}catch{}}var kt=Math.clz32?Math.clz32:k,Nt=Math.log,re=Math.LN2;function k(t){return t>>>=0,t===0?32:31-(Nt(t)/re|0)|0}var zt=256,bt=262144,Gt=4194304;function Rt(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&261888;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function gt(t,n,a){var r=t.pendingLanes;if(r===0)return 0;var c=0,f=t.suspendedLanes,g=t.pingedLanes;t=t.warmLanes;var T=r&134217727;return T!==0?(r=T&~f,r!==0?c=Rt(r):(g&=T,g!==0?c=Rt(g):a||(a=T&~t,a!==0&&(c=Rt(a))))):(T=r&~f,T!==0?c=Rt(T):g!==0?c=Rt(g):a||(a=r&~t,a!==0&&(c=Rt(a)))),c===0?0:n!==0&&n!==c&&(n&f)===0&&(f=c&-c,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:c}function Ht(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function oe(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Ie(){var t=Gt;return Gt<<=1,(Gt&62914560)===0&&(Gt=4194304),t}function we(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function vn(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function mi(t,n,a,r,c,f){var g=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var T=t.entanglements,I=t.expirationTimes,_=t.hiddenUpdates;for(a=g&~a;0<a;){var ut=31-kt(a),pt=1<<ut;T[ut]=0,I[ut]=-1;var nt=_[ut];if(nt!==null)for(_[ut]=null,ut=0;ut<nt.length;ut++){var rt=nt[ut];rt!==null&&(rt.lane&=-536870913)}a&=~pt}r!==0&&Pr(t,r,0),f!==0&&c===0&&t.tag!==0&&(t.suspendedLanes|=f&~(g&~n))}function Pr(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var r=31-kt(n);t.entangledLanes|=n,t.entanglements[r]=t.entanglements[r]|1073741824|a&261930}function Br(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var r=31-kt(a),c=1<<r;c&n|t[r]&n&&(t[r]|=n),a&=~c}}function wi(t,n){var a=n&-n;return a=(a&42)!==0?1:Ja(a),(a&(t.suspendedLanes|n))!==0?0:a}function Ja(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function Ds(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function Fr(){var t=J.p;return t!==0?t:(t=window.event,t===void 0?32:ov(t.type))}function Za(t,n){var a=J.p;try{return J.p=t,n()}finally{J.p=a}}var gi=Math.random().toString(36).slice(2),Je="__reactFiber$"+gi,xn="__reactProps$"+gi,Gi="__reactContainer$"+gi,Ir="__reactEvents$"+gi,Vc="__reactListeners$"+gi,kc="__reactHandles$"+gi,Ko="__reactResources$"+gi,_a="__reactMarker$"+gi;function Gr(t){delete t[Je],delete t[xn],delete t[Ir],delete t[Vc],delete t[kc]}function b(t){var n=t[Je];if(n)return n;for(var a=t.parentNode;a;){if(n=a[Gi]||a[Je]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=jg(t);t!==null;){if(a=t[Je])return a;t=jg(t)}return n}t=a,a=t.parentNode}return null}function K(t){if(t=t[Je]||t[Gi]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function at(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(s(33))}function st(t){var n=t[Ko];return n||(n=t[Ko]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function q(t){t[_a]=!0}var wt=new Set,Ot={};function It(t,n){Ft(t,n),Ft(t+"Capture",n)}function Ft(t,n){for(Ot[t]=n,t=0;t<n.length;t++)wt.add(n[t])}var ne=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),ie={},Jt={};function ge(t){return ae.call(Jt,t)?!0:ae.call(ie,t)?!1:ne.test(t)?Jt[t]=!0:(ie[t]=!0,!1)}function De(t,n,a){if(ge(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var r=n.toLowerCase().slice(0,5);if(r!=="data-"&&r!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,""+a)}}function Xe(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,""+a)}}function Re(t,n,a,r){if(r===null)t.removeAttribute(a);else{switch(typeof r){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,""+r)}}function pe(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function te(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function We(t,n,a){var r=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof r<"u"&&typeof r.get=="function"&&typeof r.set=="function"){var c=r.get,f=r.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return c.call(this)},set:function(g){a=""+g,f.call(this,g)}}),Object.defineProperty(t,n,{enumerable:r.enumerable}),{getValue:function(){return a},setValue:function(g){a=""+g},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function Me(t){if(!t._valueTracker){var n=te(t)?"checked":"value";t._valueTracker=We(t,n,""+t[n])}}function Tn(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),r="";return t&&(r=te(t)?t.checked?"true":"false":t.value),t=r,t!==a?(n.setValue(t),!0):!1}function vi(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}var Un=/[\n"\\]/g;function pn(t){return t.replace(Un,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function Ge(t,n,a,r,c,f,g,T){t.name="",g!=null&&typeof g!="function"&&typeof g!="symbol"&&typeof g!="boolean"?t.type=g:t.removeAttribute("type"),n!=null?g==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+pe(n)):t.value!==""+pe(n)&&(t.value=""+pe(n)):g!=="submit"&&g!=="reset"||t.removeAttribute("value"),n!=null?bn(t,g,pe(n)):a!=null?bn(t,g,pe(a)):r!=null&&t.removeAttribute("value"),c==null&&f!=null&&(t.defaultChecked=!!f),c!=null&&(t.checked=c&&typeof c!="function"&&typeof c!="symbol"),T!=null&&typeof T!="function"&&typeof T!="symbol"&&typeof T!="boolean"?t.name=""+pe(T):t.removeAttribute("name")}function Ln(t,n,a,r,c,f,g,T){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(t.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){Me(t);return}a=a!=null?""+pe(a):"",n=n!=null?""+pe(n):a,T||n===t.value||(t.value=n),t.defaultValue=n}r=r??c,r=typeof r!="function"&&typeof r!="symbol"&&!!r,t.checked=T?t.checked:!!r,t.defaultChecked=!!r,g!=null&&typeof g!="function"&&typeof g!="symbol"&&typeof g!="boolean"&&(t.name=g),Me(t)}function bn(t,n,a){n==="number"&&vi(t.ownerDocument)===t||t.defaultValue===""+a||(t.defaultValue=""+a)}function Ze(t,n,a,r){if(t=t.options,n){n={};for(var c=0;c<a.length;c++)n["$"+a[c]]=!0;for(a=0;a<t.length;a++)c=n.hasOwnProperty("$"+t[a].value),t[a].selected!==c&&(t[a].selected=c),c&&r&&(t[a].defaultSelected=!0)}else{for(a=""+pe(a),n=null,c=0;c<t.length;c++){if(t[c].value===a){t[c].selected=!0,r&&(t[c].defaultSelected=!0);return}n!==null||t[c].disabled||(n=t[c])}n!==null&&(n.selected=!0)}}function Sn(t,n,a){if(n!=null&&(n=""+pe(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+pe(a):""}function Us(t,n,a,r){if(n==null){if(r!=null){if(a!=null)throw Error(s(92));if(vt(r)){if(1<r.length)throw Error(s(93));r=r[0]}a=r}a==null&&(a=""),n=a}a=pe(n),t.defaultValue=a,r=t.textContent,r===a&&r!==""&&r!==null&&(t.value=r),Me(t)}function Fn(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var sx=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Od(t,n,a){var r=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?r?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":r?t.setProperty(n,a):typeof a!="number"||a===0||sx.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function Pd(t,n,a){if(n!=null&&typeof n!="object")throw Error(s(62));if(t=t.style,a!=null){for(var r in a)!a.hasOwnProperty(r)||n!=null&&n.hasOwnProperty(r)||(r.indexOf("--")===0?t.setProperty(r,""):r==="float"?t.cssFloat="":t[r]="");for(var c in n)r=n[c],n.hasOwnProperty(c)&&a[c]!==r&&Od(t,c,r)}else for(var f in n)n.hasOwnProperty(f)&&Od(t,f,n[f])}function qc(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var rx=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),ox=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Yo(t){return ox.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function Hi(){}var Xc=null;function jc(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var Ls=null,Ns=null;function Bd(t){var n=K(t);if(n&&(t=n.stateNode)){var a=t[xn]||null;t:switch(t=n.stateNode,n.type){case"input":if(Ge(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+pn(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var r=a[n];if(r!==t&&r.form===t.form){var c=r[xn]||null;if(!c)throw Error(s(90));Ge(r,c.value,c.defaultValue,c.defaultValue,c.checked,c.defaultChecked,c.type,c.name)}}for(n=0;n<a.length;n++)r=a[n],r.form===t.form&&Tn(r)}break t;case"textarea":Sn(t,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&Ze(t,!!a.multiple,n,!1)}}}var Wc=!1;function Fd(t,n,a){if(Wc)return t(n,a);Wc=!0;try{var r=t(n);return r}finally{if(Wc=!1,(Ls!==null||Ns!==null)&&(Pl(),Ls&&(n=Ls,t=Ns,Ns=Ls=null,Bd(n),t)))for(n=0;n<t.length;n++)Bd(t[n])}}function Hr(t,n){var a=t.stateNode;if(a===null)return null;var r=a[xn]||null;if(r===null)return null;a=r[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(t=t.type,r=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!r;break t;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(s(231,n,typeof a));return a}var Vi=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Kc=!1;if(Vi)try{var Vr={};Object.defineProperty(Vr,"passive",{get:function(){Kc=!0}}),window.addEventListener("test",Vr,Vr),window.removeEventListener("test",Vr,Vr)}catch{Kc=!1}var pa=null,Yc=null,Qo=null;function Id(){if(Qo)return Qo;var t,n=Yc,a=n.length,r,c="value"in pa?pa.value:pa.textContent,f=c.length;for(t=0;t<a&&n[t]===c[t];t++);var g=a-t;for(r=1;r<=g&&n[a-r]===c[f-r];r++);return Qo=c.slice(t,1<r?1-r:void 0)}function Jo(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function Zo(){return!0}function Gd(){return!1}function In(t){function n(a,r,c,f,g){this._reactName=a,this._targetInst=c,this.type=r,this.nativeEvent=f,this.target=g,this.currentTarget=null;for(var T in t)t.hasOwnProperty(T)&&(a=t[T],this[T]=a?a(f):f[T]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?Zo:Gd,this.isPropagationStopped=Gd,this}return S(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=Zo)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=Zo)},persist:function(){},isPersistent:Zo}),n}var $a={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},_o=In($a),kr=S({},$a,{view:0,detail:0}),lx=In(kr),Qc,Jc,qr,$o=S({},kr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:_c,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==qr&&(qr&&t.type==="mousemove"?(Qc=t.screenX-qr.screenX,Jc=t.screenY-qr.screenY):Jc=Qc=0,qr=t),Qc)},movementY:function(t){return"movementY"in t?t.movementY:Jc}}),Hd=In($o),cx=S({},$o,{dataTransfer:0}),ux=In(cx),fx=S({},kr,{relatedTarget:0}),Zc=In(fx),hx=S({},$a,{animationName:0,elapsedTime:0,pseudoElement:0}),dx=In(hx),px=S({},$a,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),mx=In(px),gx=S({},$a,{data:0}),Vd=In(gx),vx={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},xx={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Sx={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Ax(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=Sx[t])?!!n[t]:!1}function _c(){return Ax}var yx=S({},kr,{key:function(t){if(t.key){var n=vx[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=Jo(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?xx[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:_c,charCode:function(t){return t.type==="keypress"?Jo(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?Jo(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),Mx=In(yx),Ex=S({},$o,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),kd=In(Ex),Tx=S({},kr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:_c}),bx=In(Tx),Rx=S({},$a,{propertyName:0,elapsedTime:0,pseudoElement:0}),Cx=In(Rx),wx=S({},$o,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),Dx=In(wx),Ux=S({},$a,{newState:0,oldState:0}),Lx=In(Ux),Nx=[9,13,27,32],$c=Vi&&"CompositionEvent"in window,Xr=null;Vi&&"documentMode"in document&&(Xr=document.documentMode);var zx=Vi&&"TextEvent"in window&&!Xr,qd=Vi&&(!$c||Xr&&8<Xr&&11>=Xr),Xd=" ",jd=!1;function Wd(t,n){switch(t){case"keyup":return Nx.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Kd(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var zs=!1;function Ox(t,n){switch(t){case"compositionend":return Kd(n);case"keypress":return n.which!==32?null:(jd=!0,Xd);case"textInput":return t=n.data,t===Xd&&jd?null:t;default:return null}}function Px(t,n){if(zs)return t==="compositionend"||!$c&&Wd(t,n)?(t=Id(),Qo=Yc=pa=null,zs=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return qd&&n.locale!=="ko"?null:n.data;default:return null}}var Bx={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Yd(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!Bx[t.type]:n==="textarea"}function Qd(t,n,a,r){Ls?Ns?Ns.push(r):Ns=[r]:Ls=r,n=kl(n,"onChange"),0<n.length&&(a=new _o("onChange","change",null,a,r),t.push({event:a,listeners:n}))}var jr=null,Wr=null;function Fx(t){Lg(t,0)}function tl(t){var n=at(t);if(Tn(n))return t}function Jd(t,n){if(t==="change")return n}var Zd=!1;if(Vi){var tu;if(Vi){var eu="oninput"in document;if(!eu){var _d=document.createElement("div");_d.setAttribute("oninput","return;"),eu=typeof _d.oninput=="function"}tu=eu}else tu=!1;Zd=tu&&(!document.documentMode||9<document.documentMode)}function $d(){jr&&(jr.detachEvent("onpropertychange",tp),Wr=jr=null)}function tp(t){if(t.propertyName==="value"&&tl(Wr)){var n=[];Qd(n,Wr,t,jc(t)),Fd(Fx,n)}}function Ix(t,n,a){t==="focusin"?($d(),jr=n,Wr=a,jr.attachEvent("onpropertychange",tp)):t==="focusout"&&$d()}function Gx(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return tl(Wr)}function Hx(t,n){if(t==="click")return tl(n)}function Vx(t,n){if(t==="input"||t==="change")return tl(n)}function kx(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var Kn=typeof Object.is=="function"?Object.is:kx;function Kr(t,n){if(Kn(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),r=Object.keys(n);if(a.length!==r.length)return!1;for(r=0;r<a.length;r++){var c=a[r];if(!ae.call(n,c)||!Kn(t[c],n[c]))return!1}return!0}function ep(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function np(t,n){var a=ep(t);t=0;for(var r;a;){if(a.nodeType===3){if(r=t+a.textContent.length,t<=n&&r>=n)return{node:a,offset:n-t};t=r}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=ep(a)}}function ip(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?ip(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function ap(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=vi(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=vi(t.document)}return n}function nu(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var qx=Vi&&"documentMode"in document&&11>=document.documentMode,Os=null,iu=null,Yr=null,au=!1;function sp(t,n,a){var r=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;au||Os==null||Os!==vi(r)||(r=Os,"selectionStart"in r&&nu(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Yr&&Kr(Yr,r)||(Yr=r,r=kl(iu,"onSelect"),0<r.length&&(n=new _o("onSelect","select",null,n,a),t.push({event:n,listeners:r}),n.target=Os)))}function ts(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var Ps={animationend:ts("Animation","AnimationEnd"),animationiteration:ts("Animation","AnimationIteration"),animationstart:ts("Animation","AnimationStart"),transitionrun:ts("Transition","TransitionRun"),transitionstart:ts("Transition","TransitionStart"),transitioncancel:ts("Transition","TransitionCancel"),transitionend:ts("Transition","TransitionEnd")},su={},rp={};Vi&&(rp=document.createElement("div").style,"AnimationEvent"in window||(delete Ps.animationend.animation,delete Ps.animationiteration.animation,delete Ps.animationstart.animation),"TransitionEvent"in window||delete Ps.transitionend.transition);function es(t){if(su[t])return su[t];if(!Ps[t])return t;var n=Ps[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in rp)return su[t]=n[a];return t}var op=es("animationend"),lp=es("animationiteration"),cp=es("animationstart"),Xx=es("transitionrun"),jx=es("transitionstart"),Wx=es("transitioncancel"),up=es("transitionend"),fp=new Map,ru="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");ru.push("scrollEnd");function xi(t,n){fp.set(t,n),It(n,[t])}var el=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},ai=[],Bs=0,ou=0;function nl(){for(var t=Bs,n=ou=Bs=0;n<t;){var a=ai[n];ai[n++]=null;var r=ai[n];ai[n++]=null;var c=ai[n];ai[n++]=null;var f=ai[n];if(ai[n++]=null,r!==null&&c!==null){var g=r.pending;g===null?c.next=c:(c.next=g.next,g.next=c),r.pending=c}f!==0&&hp(a,c,f)}}function il(t,n,a,r){ai[Bs++]=t,ai[Bs++]=n,ai[Bs++]=a,ai[Bs++]=r,ou|=r,t.lanes|=r,t=t.alternate,t!==null&&(t.lanes|=r)}function lu(t,n,a,r){return il(t,n,a,r),al(t)}function ns(t,n){return il(t,null,null,n),al(t)}function hp(t,n,a){t.lanes|=a;var r=t.alternate;r!==null&&(r.lanes|=a);for(var c=!1,f=t.return;f!==null;)f.childLanes|=a,r=f.alternate,r!==null&&(r.childLanes|=a),f.tag===22&&(t=f.stateNode,t===null||t._visibility&1||(c=!0)),t=f,f=f.return;return t.tag===3?(f=t.stateNode,c&&n!==null&&(c=31-kt(a),t=f.hiddenUpdates,r=t[c],r===null?t[c]=[n]:r.push(n),n.lane=a|536870912),f):null}function al(t){if(50<vo)throw vo=0,xf=null,Error(s(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var Fs={};function Kx(t,n,a,r){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Yn(t,n,a,r){return new Kx(t,n,a,r)}function cu(t){return t=t.prototype,!(!t||!t.isReactComponent)}function ki(t,n){var a=t.alternate;return a===null?(a=Yn(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&65011712,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function dp(t,n){t.flags&=65011714;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function sl(t,n,a,r,c,f){var g=0;if(r=t,typeof t=="function")cu(t)&&(g=1);else if(typeof t=="string")g=_S(t,a,Q.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(t){case U:return t=Yn(31,a,n,c),t.elementType=U,t.lanes=f,t;case D:return is(a.children,c,f,n);case y:g=8,c|=24;break;case x:return t=Yn(12,a,n,c|2),t.elementType=x,t.lanes=f,t;case j:return t=Yn(13,a,n,c),t.elementType=j,t.lanes=f,t;case N:return t=Yn(19,a,n,c),t.elementType=N,t.lanes=f,t;default:if(typeof t=="object"&&t!==null)switch(t.$$typeof){case P:g=10;break t;case G:g=9;break t;case L:g=11;break t;case F:g=14;break t;case X:g=16,r=null;break t}g=29,a=Error(s(130,t===null?"null":typeof t,"")),r=null}return n=Yn(g,a,n,c),n.elementType=t,n.type=r,n.lanes=f,n}function is(t,n,a,r){return t=Yn(7,t,r,n),t.lanes=a,t}function uu(t,n,a){return t=Yn(6,t,null,n),t.lanes=a,t}function pp(t){var n=Yn(18,null,null,0);return n.stateNode=t,n}function fu(t,n,a){return n=Yn(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var mp=new WeakMap;function si(t,n){if(typeof t=="object"&&t!==null){var a=mp.get(t);return a!==void 0?a:(n={value:t,source:n,stack:Dt(n)},mp.set(t,n),n)}return{value:t,source:n,stack:Dt(n)}}var Is=[],Gs=0,rl=null,Qr=0,ri=[],oi=0,ma=null,Di=1,Ui="";function qi(t,n){Is[Gs++]=Qr,Is[Gs++]=rl,rl=t,Qr=n}function gp(t,n,a){ri[oi++]=Di,ri[oi++]=Ui,ri[oi++]=ma,ma=t;var r=Di;t=Ui;var c=32-kt(r)-1;r&=~(1<<c),a+=1;var f=32-kt(n)+c;if(30<f){var g=c-c%5;f=(r&(1<<g)-1).toString(32),r>>=g,c-=g,Di=1<<32-kt(n)+c|a<<c|r,Ui=f+t}else Di=1<<f|a<<c|r,Ui=t}function hu(t){t.return!==null&&(qi(t,1),gp(t,1,0))}function du(t){for(;t===rl;)rl=Is[--Gs],Is[Gs]=null,Qr=Is[--Gs],Is[Gs]=null;for(;t===ma;)ma=ri[--oi],ri[oi]=null,Ui=ri[--oi],ri[oi]=null,Di=ri[--oi],ri[oi]=null}function vp(t,n){ri[oi++]=Di,ri[oi++]=Ui,ri[oi++]=ma,Di=n.id,Ui=n.overflow,ma=t}var An=null,Ke=null,Ce=!1,ga=null,li=!1,pu=Error(s(519));function va(t){var n=Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Jr(si(n,t)),pu}function xp(t){var n=t.stateNode,a=t.type,r=t.memoizedProps;switch(n[Je]=t,n[xn]=r,a){case"dialog":ye("cancel",n),ye("close",n);break;case"iframe":case"object":case"embed":ye("load",n);break;case"video":case"audio":for(a=0;a<So.length;a++)ye(So[a],n);break;case"source":ye("error",n);break;case"img":case"image":case"link":ye("error",n),ye("load",n);break;case"details":ye("toggle",n);break;case"input":ye("invalid",n),Ln(n,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case"select":ye("invalid",n);break;case"textarea":ye("invalid",n),Us(n,r.value,r.defaultValue,r.children)}a=r.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||r.suppressHydrationWarning===!0||Pg(n.textContent,a)?(r.popover!=null&&(ye("beforetoggle",n),ye("toggle",n)),r.onScroll!=null&&ye("scroll",n),r.onScrollEnd!=null&&ye("scrollend",n),r.onClick!=null&&(n.onclick=Hi),n=!0):n=!1,n||va(t,!0)}function Sp(t){for(An=t.return;An;)switch(An.tag){case 5:case 31:case 13:li=!1;return;case 27:case 3:li=!0;return;default:An=An.return}}function Hs(t){if(t!==An)return!1;if(!Ce)return Sp(t),Ce=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||zf(t.type,t.memoizedProps)),a=!a),a&&Ke&&va(t),Sp(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));Ke=Xg(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));Ke=Xg(t)}else n===27?(n=Ke,La(t.type)?(t=If,If=null,Ke=t):Ke=n):Ke=An?ui(t.stateNode.nextSibling):null;return!0}function as(){Ke=An=null,Ce=!1}function mu(){var t=ga;return t!==null&&(kn===null?kn=t:kn.push.apply(kn,t),ga=null),t}function Jr(t){ga===null?ga=[t]:ga.push(t)}var gu=z(null),ss=null,Xi=null;function xa(t,n,a){Et(gu,n._currentValue),n._currentValue=a}function ji(t){t._currentValue=gu.current,$(gu)}function vu(t,n,a){for(;t!==null;){var r=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),t===a)break;t=t.return}}function xu(t,n,a,r){var c=t.child;for(c!==null&&(c.return=t);c!==null;){var f=c.dependencies;if(f!==null){var g=c.child;f=f.firstContext;t:for(;f!==null;){var T=f;f=c;for(var I=0;I<n.length;I++)if(T.context===n[I]){f.lanes|=a,T=f.alternate,T!==null&&(T.lanes|=a),vu(f.return,a,t),r||(g=null);break t}f=T.next}}else if(c.tag===18){if(g=c.return,g===null)throw Error(s(341));g.lanes|=a,f=g.alternate,f!==null&&(f.lanes|=a),vu(g,a,t),g=null}else g=c.child;if(g!==null)g.return=c;else for(g=c;g!==null;){if(g===t){g=null;break}if(c=g.sibling,c!==null){c.return=g.return,g=c;break}g=g.return}c=g}}function Vs(t,n,a,r){t=null;for(var c=n,f=!1;c!==null;){if(!f){if((c.flags&524288)!==0)f=!0;else if((c.flags&262144)!==0)break}if(c.tag===10){var g=c.alternate;if(g===null)throw Error(s(387));if(g=g.memoizedProps,g!==null){var T=c.type;Kn(c.pendingProps.value,g.value)||(t!==null?t.push(T):t=[T])}}else if(c===Tt.current){if(g=c.alternate,g===null)throw Error(s(387));g.memoizedState.memoizedState!==c.memoizedState.memoizedState&&(t!==null?t.push(To):t=[To])}c=c.return}t!==null&&xu(n,t,a,r),n.flags|=262144}function ol(t){for(t=t.firstContext;t!==null;){if(!Kn(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function rs(t){ss=t,Xi=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function yn(t){return Ap(ss,t)}function ll(t,n){return ss===null&&rs(t),Ap(t,n)}function Ap(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},Xi===null){if(t===null)throw Error(s(308));Xi=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else Xi=Xi.next=n;return a}var Yx=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,r){t.push(r)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},Qx=o.unstable_scheduleCallback,Jx=o.unstable_NormalPriority,rn={$$typeof:P,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Su(){return{controller:new Yx,data:new Map,refCount:0}}function Zr(t){t.refCount--,t.refCount===0&&Qx(Jx,function(){t.controller.abort()})}var _r=null,Au=0,ks=0,qs=null;function Zx(t,n){if(_r===null){var a=_r=[];Au=0,ks=Tf(),qs={status:"pending",value:void 0,then:function(r){a.push(r)}}}return Au++,n.then(yp,yp),n}function yp(){if(--Au===0&&_r!==null){qs!==null&&(qs.status="fulfilled");var t=_r;_r=null,ks=0,qs=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function _x(t,n){var a=[],r={status:"pending",value:null,reason:null,then:function(c){a.push(c)}};return t.then(function(){r.status="fulfilled",r.value=n;for(var c=0;c<a.length;c++)(0,a[c])(n)},function(c){for(r.status="rejected",r.reason=c,c=0;c<a.length;c++)(0,a[c])(void 0)}),r}var Mp=B.S;B.S=function(t,n){sg=E(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&Zx(t,n),Mp!==null&&Mp(t,n)};var os=z(null);function yu(){var t=os.current;return t!==null?t:je.pooledCache}function cl(t,n){n===null?Et(os,os.current):Et(os,n.pool)}function Ep(){var t=yu();return t===null?null:{parent:rn._currentValue,pool:t}}var Xs=Error(s(460)),Mu=Error(s(474)),ul=Error(s(542)),fl={then:function(){}};function Tp(t){return t=t.status,t==="fulfilled"||t==="rejected"}function bp(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(Hi,Hi),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Cp(t),t;default:if(typeof n.status=="string")n.then(Hi,Hi);else{if(t=je,t!==null&&100<t.shellSuspendCounter)throw Error(s(482));t=n,t.status="pending",t.then(function(r){if(n.status==="pending"){var c=n;c.status="fulfilled",c.value=r}},function(r){if(n.status==="pending"){var c=n;c.status="rejected",c.reason=r}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Cp(t),t}throw cs=n,Xs}}function ls(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(cs=a,Xs):a}}var cs=null;function Rp(){if(cs===null)throw Error(s(459));var t=cs;return cs=null,t}function Cp(t){if(t===Xs||t===ul)throw Error(s(483))}var js=null,$r=0;function hl(t){var n=$r;return $r+=1,js===null&&(js=[]),bp(js,t,n)}function to(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function dl(t,n){throw n.$$typeof===A?Error(s(525)):(t=Object.prototype.toString.call(n),Error(s(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function wp(t){function n(Y,H){if(t){var Z=Y.deletions;Z===null?(Y.deletions=[H],Y.flags|=16):Z.push(H)}}function a(Y,H){if(!t)return null;for(;H!==null;)n(Y,H),H=H.sibling;return null}function r(Y){for(var H=new Map;Y!==null;)Y.key!==null?H.set(Y.key,Y):H.set(Y.index,Y),Y=Y.sibling;return H}function c(Y,H){return Y=ki(Y,H),Y.index=0,Y.sibling=null,Y}function f(Y,H,Z){return Y.index=Z,t?(Z=Y.alternate,Z!==null?(Z=Z.index,Z<H?(Y.flags|=67108866,H):Z):(Y.flags|=67108866,H)):(Y.flags|=1048576,H)}function g(Y){return t&&Y.alternate===null&&(Y.flags|=67108866),Y}function T(Y,H,Z,ht){return H===null||H.tag!==6?(H=uu(Z,Y.mode,ht),H.return=Y,H):(H=c(H,Z),H.return=Y,H)}function I(Y,H,Z,ht){var $t=Z.type;return $t===D?ut(Y,H,Z.props.children,ht,Z.key):H!==null&&(H.elementType===$t||typeof $t=="object"&&$t!==null&&$t.$$typeof===X&&ls($t)===H.type)?(H=c(H,Z.props),to(H,Z),H.return=Y,H):(H=sl(Z.type,Z.key,Z.props,null,Y.mode,ht),to(H,Z),H.return=Y,H)}function _(Y,H,Z,ht){return H===null||H.tag!==4||H.stateNode.containerInfo!==Z.containerInfo||H.stateNode.implementation!==Z.implementation?(H=fu(Z,Y.mode,ht),H.return=Y,H):(H=c(H,Z.children||[]),H.return=Y,H)}function ut(Y,H,Z,ht,$t){return H===null||H.tag!==7?(H=is(Z,Y.mode,ht,$t),H.return=Y,H):(H=c(H,Z),H.return=Y,H)}function pt(Y,H,Z){if(typeof H=="string"&&H!==""||typeof H=="number"||typeof H=="bigint")return H=uu(""+H,Y.mode,Z),H.return=Y,H;if(typeof H=="object"&&H!==null){switch(H.$$typeof){case M:return Z=sl(H.type,H.key,H.props,null,Y.mode,Z),to(Z,H),Z.return=Y,Z;case R:return H=fu(H,Y.mode,Z),H.return=Y,H;case X:return H=ls(H),pt(Y,H,Z)}if(vt(H)||ot(H))return H=is(H,Y.mode,Z,null),H.return=Y,H;if(typeof H.then=="function")return pt(Y,hl(H),Z);if(H.$$typeof===P)return pt(Y,ll(Y,H),Z);dl(Y,H)}return null}function nt(Y,H,Z,ht){var $t=H!==null?H.key:null;if(typeof Z=="string"&&Z!==""||typeof Z=="number"||typeof Z=="bigint")return $t!==null?null:T(Y,H,""+Z,ht);if(typeof Z=="object"&&Z!==null){switch(Z.$$typeof){case M:return Z.key===$t?I(Y,H,Z,ht):null;case R:return Z.key===$t?_(Y,H,Z,ht):null;case X:return Z=ls(Z),nt(Y,H,Z,ht)}if(vt(Z)||ot(Z))return $t!==null?null:ut(Y,H,Z,ht,null);if(typeof Z.then=="function")return nt(Y,H,hl(Z),ht);if(Z.$$typeof===P)return nt(Y,H,ll(Y,Z),ht);dl(Y,Z)}return null}function rt(Y,H,Z,ht,$t){if(typeof ht=="string"&&ht!==""||typeof ht=="number"||typeof ht=="bigint")return Y=Y.get(Z)||null,T(H,Y,""+ht,$t);if(typeof ht=="object"&&ht!==null){switch(ht.$$typeof){case M:return Y=Y.get(ht.key===null?Z:ht.key)||null,I(H,Y,ht,$t);case R:return Y=Y.get(ht.key===null?Z:ht.key)||null,_(H,Y,ht,$t);case X:return ht=ls(ht),rt(Y,H,Z,ht,$t)}if(vt(ht)||ot(ht))return Y=Y.get(Z)||null,ut(H,Y,ht,$t,null);if(typeof ht.then=="function")return rt(Y,H,Z,hl(ht),$t);if(ht.$$typeof===P)return rt(Y,H,Z,ll(H,ht),$t);dl(H,ht)}return null}function Vt(Y,H,Z,ht){for(var $t=null,Ue=null,Xt=H,he=H=0,Te=null;Xt!==null&&he<Z.length;he++){Xt.index>he?(Te=Xt,Xt=null):Te=Xt.sibling;var Le=nt(Y,Xt,Z[he],ht);if(Le===null){Xt===null&&(Xt=Te);break}t&&Xt&&Le.alternate===null&&n(Y,Xt),H=f(Le,H,he),Ue===null?$t=Le:Ue.sibling=Le,Ue=Le,Xt=Te}if(he===Z.length)return a(Y,Xt),Ce&&qi(Y,he),$t;if(Xt===null){for(;he<Z.length;he++)Xt=pt(Y,Z[he],ht),Xt!==null&&(H=f(Xt,H,he),Ue===null?$t=Xt:Ue.sibling=Xt,Ue=Xt);return Ce&&qi(Y,he),$t}for(Xt=r(Xt);he<Z.length;he++)Te=rt(Xt,Y,he,Z[he],ht),Te!==null&&(t&&Te.alternate!==null&&Xt.delete(Te.key===null?he:Te.key),H=f(Te,H,he),Ue===null?$t=Te:Ue.sibling=Te,Ue=Te);return t&&Xt.forEach(function(Ba){return n(Y,Ba)}),Ce&&qi(Y,he),$t}function ee(Y,H,Z,ht){if(Z==null)throw Error(s(151));for(var $t=null,Ue=null,Xt=H,he=H=0,Te=null,Le=Z.next();Xt!==null&&!Le.done;he++,Le=Z.next()){Xt.index>he?(Te=Xt,Xt=null):Te=Xt.sibling;var Ba=nt(Y,Xt,Le.value,ht);if(Ba===null){Xt===null&&(Xt=Te);break}t&&Xt&&Ba.alternate===null&&n(Y,Xt),H=f(Ba,H,he),Ue===null?$t=Ba:Ue.sibling=Ba,Ue=Ba,Xt=Te}if(Le.done)return a(Y,Xt),Ce&&qi(Y,he),$t;if(Xt===null){for(;!Le.done;he++,Le=Z.next())Le=pt(Y,Le.value,ht),Le!==null&&(H=f(Le,H,he),Ue===null?$t=Le:Ue.sibling=Le,Ue=Le);return Ce&&qi(Y,he),$t}for(Xt=r(Xt);!Le.done;he++,Le=Z.next())Le=rt(Xt,Y,he,Le.value,ht),Le!==null&&(t&&Le.alternate!==null&&Xt.delete(Le.key===null?he:Le.key),H=f(Le,H,he),Ue===null?$t=Le:Ue.sibling=Le,Ue=Le);return t&&Xt.forEach(function(cA){return n(Y,cA)}),Ce&&qi(Y,he),$t}function ke(Y,H,Z,ht){if(typeof Z=="object"&&Z!==null&&Z.type===D&&Z.key===null&&(Z=Z.props.children),typeof Z=="object"&&Z!==null){switch(Z.$$typeof){case M:t:{for(var $t=Z.key;H!==null;){if(H.key===$t){if($t=Z.type,$t===D){if(H.tag===7){a(Y,H.sibling),ht=c(H,Z.props.children),ht.return=Y,Y=ht;break t}}else if(H.elementType===$t||typeof $t=="object"&&$t!==null&&$t.$$typeof===X&&ls($t)===H.type){a(Y,H.sibling),ht=c(H,Z.props),to(ht,Z),ht.return=Y,Y=ht;break t}a(Y,H);break}else n(Y,H);H=H.sibling}Z.type===D?(ht=is(Z.props.children,Y.mode,ht,Z.key),ht.return=Y,Y=ht):(ht=sl(Z.type,Z.key,Z.props,null,Y.mode,ht),to(ht,Z),ht.return=Y,Y=ht)}return g(Y);case R:t:{for($t=Z.key;H!==null;){if(H.key===$t)if(H.tag===4&&H.stateNode.containerInfo===Z.containerInfo&&H.stateNode.implementation===Z.implementation){a(Y,H.sibling),ht=c(H,Z.children||[]),ht.return=Y,Y=ht;break t}else{a(Y,H);break}else n(Y,H);H=H.sibling}ht=fu(Z,Y.mode,ht),ht.return=Y,Y=ht}return g(Y);case X:return Z=ls(Z),ke(Y,H,Z,ht)}if(vt(Z))return Vt(Y,H,Z,ht);if(ot(Z)){if($t=ot(Z),typeof $t!="function")throw Error(s(150));return Z=$t.call(Z),ee(Y,H,Z,ht)}if(typeof Z.then=="function")return ke(Y,H,hl(Z),ht);if(Z.$$typeof===P)return ke(Y,H,ll(Y,Z),ht);dl(Y,Z)}return typeof Z=="string"&&Z!==""||typeof Z=="number"||typeof Z=="bigint"?(Z=""+Z,H!==null&&H.tag===6?(a(Y,H.sibling),ht=c(H,Z),ht.return=Y,Y=ht):(a(Y,H),ht=uu(Z,Y.mode,ht),ht.return=Y,Y=ht),g(Y)):a(Y,H)}return function(Y,H,Z,ht){try{$r=0;var $t=ke(Y,H,Z,ht);return js=null,$t}catch(Xt){if(Xt===Xs||Xt===ul)throw Xt;var Ue=Yn(29,Xt,null,Y.mode);return Ue.lanes=ht,Ue.return=Y,Ue}}}var us=wp(!0),Dp=wp(!1),Sa=!1;function Eu(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Tu(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Aa(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function ya(t,n,a){var r=t.updateQueue;if(r===null)return null;if(r=r.shared,(Oe&2)!==0){var c=r.pending;return c===null?n.next=n:(n.next=c.next,c.next=n),r.pending=n,n=al(t),hp(t,null,a),n}return il(t,r,n,a),al(t)}function eo(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var r=n.lanes;r&=t.pendingLanes,a|=r,n.lanes=a,Br(t,a)}}function bu(t,n){var a=t.updateQueue,r=t.alternate;if(r!==null&&(r=r.updateQueue,a===r)){var c=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var g={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?c=f=g:f=f.next=g,a=a.next}while(a!==null);f===null?c=f=n:f=f.next=n}else c=f=n;a={baseState:r.baseState,firstBaseUpdate:c,lastBaseUpdate:f,shared:r.shared,callbacks:r.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var Ru=!1;function no(){if(Ru){var t=qs;if(t!==null)throw t}}function io(t,n,a,r){Ru=!1;var c=t.updateQueue;Sa=!1;var f=c.firstBaseUpdate,g=c.lastBaseUpdate,T=c.shared.pending;if(T!==null){c.shared.pending=null;var I=T,_=I.next;I.next=null,g===null?f=_:g.next=_,g=I;var ut=t.alternate;ut!==null&&(ut=ut.updateQueue,T=ut.lastBaseUpdate,T!==g&&(T===null?ut.firstBaseUpdate=_:T.next=_,ut.lastBaseUpdate=I))}if(f!==null){var pt=c.baseState;g=0,ut=_=I=null,T=f;do{var nt=T.lane&-536870913,rt=nt!==T.lane;if(rt?(Ee&nt)===nt:(r&nt)===nt){nt!==0&&nt===ks&&(Ru=!0),ut!==null&&(ut=ut.next={lane:0,tag:T.tag,payload:T.payload,callback:null,next:null});t:{var Vt=t,ee=T;nt=n;var ke=a;switch(ee.tag){case 1:if(Vt=ee.payload,typeof Vt=="function"){pt=Vt.call(ke,pt,nt);break t}pt=Vt;break t;case 3:Vt.flags=Vt.flags&-65537|128;case 0:if(Vt=ee.payload,nt=typeof Vt=="function"?Vt.call(ke,pt,nt):Vt,nt==null)break t;pt=S({},pt,nt);break t;case 2:Sa=!0}}nt=T.callback,nt!==null&&(t.flags|=64,rt&&(t.flags|=8192),rt=c.callbacks,rt===null?c.callbacks=[nt]:rt.push(nt))}else rt={lane:nt,tag:T.tag,payload:T.payload,callback:T.callback,next:null},ut===null?(_=ut=rt,I=pt):ut=ut.next=rt,g|=nt;if(T=T.next,T===null){if(T=c.shared.pending,T===null)break;rt=T,T=rt.next,rt.next=null,c.lastBaseUpdate=rt,c.shared.pending=null}}while(!0);ut===null&&(I=pt),c.baseState=I,c.firstBaseUpdate=_,c.lastBaseUpdate=ut,f===null&&(c.shared.lanes=0),Ra|=g,t.lanes=g,t.memoizedState=pt}}function Up(t,n){if(typeof t!="function")throw Error(s(191,t));t.call(n)}function Lp(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Up(a[t],n)}var Ws=z(null),pl=z(0);function Np(t,n){t=ta,Et(pl,t),Et(Ws,n),ta=t|n.baseLanes}function Cu(){Et(pl,ta),Et(Ws,Ws.current)}function wu(){ta=pl.current,$(Ws),$(pl)}var Qn=z(null),ci=null;function Ma(t){var n=t.alternate;Et(nn,nn.current&1),Et(Qn,t),ci===null&&(n===null||Ws.current!==null||n.memoizedState!==null)&&(ci=t)}function Du(t){Et(nn,nn.current),Et(Qn,t),ci===null&&(ci=t)}function zp(t){t.tag===22?(Et(nn,nn.current),Et(Qn,t),ci===null&&(ci=t)):Ea()}function Ea(){Et(nn,nn.current),Et(Qn,Qn.current)}function Jn(t){$(Qn),ci===t&&(ci=null),$(nn)}var nn=z(0);function ml(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||Bf(a)||Ff(a)))return n}else if(n.tag===19&&(n.memoizedProps.revealOrder==="forwards"||n.memoizedProps.revealOrder==="backwards"||n.memoizedProps.revealOrder==="unstable_legacy-backwards"||n.memoizedProps.revealOrder==="together")){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var Wi=0,ue=null,He=null,on=null,gl=!1,Ks=!1,fs=!1,vl=0,ao=0,Ys=null,$x=0;function _e(){throw Error(s(321))}function Uu(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!Kn(t[a],n[a]))return!1;return!0}function Lu(t,n,a,r,c,f){return Wi=f,ue=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,B.H=t===null||t.memoizedState===null?gm:Wu,fs=!1,f=a(r,c),fs=!1,Ks&&(f=Pp(n,a,r,c)),Op(t),f}function Op(t){B.H=oo;var n=He!==null&&He.next!==null;if(Wi=0,on=He=ue=null,gl=!1,ao=0,Ys=null,n)throw Error(s(300));t===null||ln||(t=t.dependencies,t!==null&&ol(t)&&(ln=!0))}function Pp(t,n,a,r){ue=t;var c=0;do{if(Ks&&(Ys=null),ao=0,Ks=!1,25<=c)throw Error(s(301));if(c+=1,on=He=null,t.updateQueue!=null){var f=t.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}B.H=vm,f=n(a,r)}while(Ks);return f}function tS(){var t=B.H,n=t.useState()[0];return n=typeof n.then=="function"?so(n):n,t=t.useState()[0],(He!==null?He.memoizedState:null)!==t&&(ue.flags|=1024),n}function Nu(){var t=vl!==0;return vl=0,t}function zu(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function Ou(t){if(gl){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}gl=!1}Wi=0,on=He=ue=null,Ks=!1,ao=vl=0,Ys=null}function Nn(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return on===null?ue.memoizedState=on=t:on=on.next=t,on}function an(){if(He===null){var t=ue.alternate;t=t!==null?t.memoizedState:null}else t=He.next;var n=on===null?ue.memoizedState:on.next;if(n!==null)on=n,He=t;else{if(t===null)throw ue.alternate===null?Error(s(467)):Error(s(310));He=t,t={memoizedState:He.memoizedState,baseState:He.baseState,baseQueue:He.baseQueue,queue:He.queue,next:null},on===null?ue.memoizedState=on=t:on=on.next=t}return on}function xl(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function so(t){var n=ao;return ao+=1,Ys===null&&(Ys=[]),t=bp(Ys,t,n),n=ue,(on===null?n.memoizedState:on.next)===null&&(n=n.alternate,B.H=n===null||n.memoizedState===null?gm:Wu),t}function Sl(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return so(t);if(t.$$typeof===P)return yn(t)}throw Error(s(438,String(t)))}function Pu(t){var n=null,a=ue.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var r=ue.alternate;r!==null&&(r=r.updateQueue,r!==null&&(r=r.memoCache,r!=null&&(n={data:r.data.map(function(c){return c.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=xl(),ue.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),r=0;r<t;r++)a[r]=w;return n.index++,a}function Ki(t,n){return typeof n=="function"?n(t):n}function Al(t){var n=an();return Bu(n,He,t)}function Bu(t,n,a){var r=t.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=a;var c=t.baseQueue,f=r.pending;if(f!==null){if(c!==null){var g=c.next;c.next=f.next,f.next=g}n.baseQueue=c=f,r.pending=null}if(f=t.baseState,c===null)t.memoizedState=f;else{n=c.next;var T=g=null,I=null,_=n,ut=!1;do{var pt=_.lane&-536870913;if(pt!==_.lane?(Ee&pt)===pt:(Wi&pt)===pt){var nt=_.revertLane;if(nt===0)I!==null&&(I=I.next={lane:0,revertLane:0,gesture:null,action:_.action,hasEagerState:_.hasEagerState,eagerState:_.eagerState,next:null}),pt===ks&&(ut=!0);else if((Wi&nt)===nt){_=_.next,nt===ks&&(ut=!0);continue}else pt={lane:0,revertLane:_.revertLane,gesture:null,action:_.action,hasEagerState:_.hasEagerState,eagerState:_.eagerState,next:null},I===null?(T=I=pt,g=f):I=I.next=pt,ue.lanes|=nt,Ra|=nt;pt=_.action,fs&&a(f,pt),f=_.hasEagerState?_.eagerState:a(f,pt)}else nt={lane:pt,revertLane:_.revertLane,gesture:_.gesture,action:_.action,hasEagerState:_.hasEagerState,eagerState:_.eagerState,next:null},I===null?(T=I=nt,g=f):I=I.next=nt,ue.lanes|=pt,Ra|=pt;_=_.next}while(_!==null&&_!==n);if(I===null?g=f:I.next=T,!Kn(f,t.memoizedState)&&(ln=!0,ut&&(a=qs,a!==null)))throw a;t.memoizedState=f,t.baseState=g,t.baseQueue=I,r.lastRenderedState=f}return c===null&&(r.lanes=0),[t.memoizedState,r.dispatch]}function Fu(t){var n=an(),a=n.queue;if(a===null)throw Error(s(311));a.lastRenderedReducer=t;var r=a.dispatch,c=a.pending,f=n.memoizedState;if(c!==null){a.pending=null;var g=c=c.next;do f=t(f,g.action),g=g.next;while(g!==c);Kn(f,n.memoizedState)||(ln=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,r]}function Bp(t,n,a){var r=ue,c=an(),f=Ce;if(f){if(a===void 0)throw Error(s(407));a=a()}else a=n();var g=!Kn((He||c).memoizedState,a);if(g&&(c.memoizedState=a,ln=!0),c=c.queue,Hu(Gp.bind(null,r,c,t),[t]),c.getSnapshot!==n||g||on!==null&&on.memoizedState.tag&1){if(r.flags|=2048,Qs(9,{destroy:void 0},Ip.bind(null,r,c,a,n),null),je===null)throw Error(s(349));f||(Wi&127)!==0||Fp(r,n,a)}return a}function Fp(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=ue.updateQueue,n===null?(n=xl(),ue.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function Ip(t,n,a,r){n.value=a,n.getSnapshot=r,Hp(n)&&Vp(t)}function Gp(t,n,a){return a(function(){Hp(n)&&Vp(t)})}function Hp(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!Kn(t,a)}catch{return!0}}function Vp(t){var n=ns(t,2);n!==null&&qn(n,t,2)}function Iu(t){var n=Nn();if(typeof t=="function"){var a=t;if(t=a(),fs){Yt(!0);try{a()}finally{Yt(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ki,lastRenderedState:t},n}function kp(t,n,a,r){return t.baseState=a,Bu(t,He,typeof r=="function"?r:Ki)}function eS(t,n,a,r,c){if(El(t))throw Error(s(485));if(t=n.action,t!==null){var f={payload:c,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(g){f.listeners.push(g)}};B.T!==null?a(!0):f.isTransition=!1,r(f),a=n.pending,a===null?(f.next=n.pending=f,qp(n,f)):(f.next=a.next,n.pending=a.next=f)}}function qp(t,n){var a=n.action,r=n.payload,c=t.state;if(n.isTransition){var f=B.T,g={};B.T=g;try{var T=a(c,r),I=B.S;I!==null&&I(g,T),Xp(t,n,T)}catch(_){Gu(t,n,_)}finally{f!==null&&g.types!==null&&(f.types=g.types),B.T=f}}else try{f=a(c,r),Xp(t,n,f)}catch(_){Gu(t,n,_)}}function Xp(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(r){jp(t,n,r)},function(r){return Gu(t,n,r)}):jp(t,n,a)}function jp(t,n,a){n.status="fulfilled",n.value=a,Wp(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,qp(t,a)))}function Gu(t,n,a){var r=t.pending;if(t.pending=null,r!==null){r=r.next;do n.status="rejected",n.reason=a,Wp(n),n=n.next;while(n!==r)}t.action=null}function Wp(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function Kp(t,n){return n}function Yp(t,n){if(Ce){var a=je.formState;if(a!==null){t:{var r=ue;if(Ce){if(Ke){e:{for(var c=Ke,f=li;c.nodeType!==8;){if(!f){c=null;break e}if(c=ui(c.nextSibling),c===null){c=null;break e}}f=c.data,c=f==="F!"||f==="F"?c:null}if(c){Ke=ui(c.nextSibling),r=c.data==="F!";break t}}va(r)}r=!1}r&&(n=a[0])}}return a=Nn(),a.memoizedState=a.baseState=n,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Kp,lastRenderedState:n},a.queue=r,a=dm.bind(null,ue,r),r.dispatch=a,r=Iu(!1),f=ju.bind(null,ue,!1,r.queue),r=Nn(),c={state:n,dispatch:null,action:t,pending:null},r.queue=c,a=eS.bind(null,ue,c,f,a),c.dispatch=a,r.memoizedState=t,[n,a,!1]}function Qp(t){var n=an();return Jp(n,He,t)}function Jp(t,n,a){if(n=Bu(t,n,Kp)[0],t=Al(Ki)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var r=so(n)}catch(g){throw g===Xs?ul:g}else r=n;n=an();var c=n.queue,f=c.dispatch;return a!==n.memoizedState&&(ue.flags|=2048,Qs(9,{destroy:void 0},nS.bind(null,c,a),null)),[r,f,t]}function nS(t,n){t.action=n}function Zp(t){var n=an(),a=He;if(a!==null)return Jp(n,a,t);an(),n=n.memoizedState,a=an();var r=a.queue.dispatch;return a.memoizedState=t,[n,r,!1]}function Qs(t,n,a,r){return t={tag:t,create:a,deps:r,inst:n,next:null},n=ue.updateQueue,n===null&&(n=xl(),ue.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(r=a.next,a.next=t,t.next=r,n.lastEffect=t),t}function _p(){return an().memoizedState}function yl(t,n,a,r){var c=Nn();ue.flags|=t,c.memoizedState=Qs(1|n,{destroy:void 0},a,r===void 0?null:r)}function Ml(t,n,a,r){var c=an();r=r===void 0?null:r;var f=c.memoizedState.inst;He!==null&&r!==null&&Uu(r,He.memoizedState.deps)?c.memoizedState=Qs(n,f,a,r):(ue.flags|=t,c.memoizedState=Qs(1|n,f,a,r))}function $p(t,n){yl(8390656,8,t,n)}function Hu(t,n){Ml(2048,8,t,n)}function iS(t){ue.flags|=4;var n=ue.updateQueue;if(n===null)n=xl(),ue.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function tm(t){var n=an().memoizedState;return iS({ref:n,nextImpl:t}),function(){if((Oe&2)!==0)throw Error(s(440));return n.impl.apply(void 0,arguments)}}function em(t,n){return Ml(4,2,t,n)}function nm(t,n){return Ml(4,4,t,n)}function im(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function am(t,n,a){a=a!=null?a.concat([t]):null,Ml(4,4,im.bind(null,n,t),a)}function Vu(){}function sm(t,n){var a=an();n=n===void 0?null:n;var r=a.memoizedState;return n!==null&&Uu(n,r[1])?r[0]:(a.memoizedState=[t,n],t)}function rm(t,n){var a=an();n=n===void 0?null:n;var r=a.memoizedState;if(n!==null&&Uu(n,r[1]))return r[0];if(r=t(),fs){Yt(!0);try{t()}finally{Yt(!1)}}return a.memoizedState=[r,n],r}function ku(t,n,a){return a===void 0||(Wi&1073741824)!==0&&(Ee&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=og(),ue.lanes|=t,Ra|=t,a)}function om(t,n,a,r){return Kn(a,n)?a:Ws.current!==null?(t=ku(t,a,r),Kn(t,n)||(ln=!0),t):(Wi&42)===0||(Wi&1073741824)!==0&&(Ee&261930)===0?(ln=!0,t.memoizedState=a):(t=og(),ue.lanes|=t,Ra|=t,n)}function lm(t,n,a,r,c){var f=J.p;J.p=f!==0&&8>f?f:8;var g=B.T,T={};B.T=T,ju(t,!1,n,a);try{var I=c(),_=B.S;if(_!==null&&_(T,I),I!==null&&typeof I=="object"&&typeof I.then=="function"){var ut=_x(I,r);ro(t,n,ut,$n(t))}else ro(t,n,r,$n(t))}catch(pt){ro(t,n,{then:function(){},status:"rejected",reason:pt},$n())}finally{J.p=f,g!==null&&T.types!==null&&(g.types=T.types),B.T=g}}function aS(){}function qu(t,n,a,r){if(t.tag!==5)throw Error(s(476));var c=cm(t).queue;lm(t,c,n,W,a===null?aS:function(){return um(t),a(r)})}function cm(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:W,baseState:W,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ki,lastRenderedState:W},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ki,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function um(t){var n=cm(t);n.next===null&&(n=t.alternate.memoizedState),ro(t,n.next.queue,{},$n())}function Xu(){return yn(To)}function fm(){return an().memoizedState}function hm(){return an().memoizedState}function sS(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=$n();t=Aa(a);var r=ya(n,t,a);r!==null&&(qn(r,n,a),eo(r,n,a)),n={cache:Su()},t.payload=n;return}n=n.return}}function rS(t,n,a){var r=$n();a={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},El(t)?pm(n,a):(a=lu(t,n,a,r),a!==null&&(qn(a,t,r),mm(a,n,r)))}function dm(t,n,a){var r=$n();ro(t,n,a,r)}function ro(t,n,a,r){var c={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(El(t))pm(n,c);else{var f=t.alternate;if(t.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var g=n.lastRenderedState,T=f(g,a);if(c.hasEagerState=!0,c.eagerState=T,Kn(T,g))return il(t,n,c,0),je===null&&nl(),!1}catch{}if(a=lu(t,n,c,r),a!==null)return qn(a,t,r),mm(a,n,r),!0}return!1}function ju(t,n,a,r){if(r={lane:2,revertLane:Tf(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},El(t)){if(n)throw Error(s(479))}else n=lu(t,a,r,2),n!==null&&qn(n,t,2)}function El(t){var n=t.alternate;return t===ue||n!==null&&n===ue}function pm(t,n){Ks=gl=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function mm(t,n,a){if((a&4194048)!==0){var r=n.lanes;r&=t.pendingLanes,a|=r,n.lanes=a,Br(t,a)}}var oo={readContext:yn,use:Sl,useCallback:_e,useContext:_e,useEffect:_e,useImperativeHandle:_e,useLayoutEffect:_e,useInsertionEffect:_e,useMemo:_e,useReducer:_e,useRef:_e,useState:_e,useDebugValue:_e,useDeferredValue:_e,useTransition:_e,useSyncExternalStore:_e,useId:_e,useHostTransitionStatus:_e,useFormState:_e,useActionState:_e,useOptimistic:_e,useMemoCache:_e,useCacheRefresh:_e};oo.useEffectEvent=_e;var gm={readContext:yn,use:Sl,useCallback:function(t,n){return Nn().memoizedState=[t,n===void 0?null:n],t},useContext:yn,useEffect:$p,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,yl(4194308,4,im.bind(null,n,t),a)},useLayoutEffect:function(t,n){return yl(4194308,4,t,n)},useInsertionEffect:function(t,n){yl(4,2,t,n)},useMemo:function(t,n){var a=Nn();n=n===void 0?null:n;var r=t();if(fs){Yt(!0);try{t()}finally{Yt(!1)}}return a.memoizedState=[r,n],r},useReducer:function(t,n,a){var r=Nn();if(a!==void 0){var c=a(n);if(fs){Yt(!0);try{a(n)}finally{Yt(!1)}}}else c=n;return r.memoizedState=r.baseState=c,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:c},r.queue=t,t=t.dispatch=rS.bind(null,ue,t),[r.memoizedState,t]},useRef:function(t){var n=Nn();return t={current:t},n.memoizedState=t},useState:function(t){t=Iu(t);var n=t.queue,a=dm.bind(null,ue,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:Vu,useDeferredValue:function(t,n){var a=Nn();return ku(a,t,n)},useTransition:function(){var t=Iu(!1);return t=lm.bind(null,ue,t.queue,!0,!1),Nn().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var r=ue,c=Nn();if(Ce){if(a===void 0)throw Error(s(407));a=a()}else{if(a=n(),je===null)throw Error(s(349));(Ee&127)!==0||Fp(r,n,a)}c.memoizedState=a;var f={value:a,getSnapshot:n};return c.queue=f,$p(Gp.bind(null,r,f,t),[t]),r.flags|=2048,Qs(9,{destroy:void 0},Ip.bind(null,r,f,a,n),null),a},useId:function(){var t=Nn(),n=je.identifierPrefix;if(Ce){var a=Ui,r=Di;a=(r&~(1<<32-kt(r)-1)).toString(32)+a,n="_"+n+"R_"+a,a=vl++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=$x++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:Xu,useFormState:Yp,useActionState:Yp,useOptimistic:function(t){var n=Nn();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=ju.bind(null,ue,!0,a),a.dispatch=n,[t,n]},useMemoCache:Pu,useCacheRefresh:function(){return Nn().memoizedState=sS.bind(null,ue)},useEffectEvent:function(t){var n=Nn(),a={impl:t};return n.memoizedState=a,function(){if((Oe&2)!==0)throw Error(s(440));return a.impl.apply(void 0,arguments)}}},Wu={readContext:yn,use:Sl,useCallback:sm,useContext:yn,useEffect:Hu,useImperativeHandle:am,useInsertionEffect:em,useLayoutEffect:nm,useMemo:rm,useReducer:Al,useRef:_p,useState:function(){return Al(Ki)},useDebugValue:Vu,useDeferredValue:function(t,n){var a=an();return om(a,He.memoizedState,t,n)},useTransition:function(){var t=Al(Ki)[0],n=an().memoizedState;return[typeof t=="boolean"?t:so(t),n]},useSyncExternalStore:Bp,useId:fm,useHostTransitionStatus:Xu,useFormState:Qp,useActionState:Qp,useOptimistic:function(t,n){var a=an();return kp(a,He,t,n)},useMemoCache:Pu,useCacheRefresh:hm};Wu.useEffectEvent=tm;var vm={readContext:yn,use:Sl,useCallback:sm,useContext:yn,useEffect:Hu,useImperativeHandle:am,useInsertionEffect:em,useLayoutEffect:nm,useMemo:rm,useReducer:Fu,useRef:_p,useState:function(){return Fu(Ki)},useDebugValue:Vu,useDeferredValue:function(t,n){var a=an();return He===null?ku(a,t,n):om(a,He.memoizedState,t,n)},useTransition:function(){var t=Fu(Ki)[0],n=an().memoizedState;return[typeof t=="boolean"?t:so(t),n]},useSyncExternalStore:Bp,useId:fm,useHostTransitionStatus:Xu,useFormState:Zp,useActionState:Zp,useOptimistic:function(t,n){var a=an();return He!==null?kp(a,He,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:Pu,useCacheRefresh:hm};vm.useEffectEvent=tm;function Ku(t,n,a,r){n=t.memoizedState,a=a(r,n),a=a==null?n:S({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var Yu={enqueueSetState:function(t,n,a){t=t._reactInternals;var r=$n(),c=Aa(r);c.payload=n,a!=null&&(c.callback=a),n=ya(t,c,r),n!==null&&(qn(n,t,r),eo(n,t,r))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var r=$n(),c=Aa(r);c.tag=1,c.payload=n,a!=null&&(c.callback=a),n=ya(t,c,r),n!==null&&(qn(n,t,r),eo(n,t,r))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=$n(),r=Aa(a);r.tag=2,n!=null&&(r.callback=n),n=ya(t,r,a),n!==null&&(qn(n,t,a),eo(n,t,a))}};function xm(t,n,a,r,c,f,g){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(r,f,g):n.prototype&&n.prototype.isPureReactComponent?!Kr(a,r)||!Kr(c,f):!0}function Sm(t,n,a,r){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,r),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,r),n.state!==t&&Yu.enqueueReplaceState(n,n.state,null)}function hs(t,n){var a=n;if("ref"in n){a={};for(var r in n)r!=="ref"&&(a[r]=n[r])}if(t=t.defaultProps){a===n&&(a=S({},a));for(var c in t)a[c]===void 0&&(a[c]=t[c])}return a}function Am(t){el(t)}function ym(t){console.error(t)}function Mm(t){el(t)}function Tl(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(r){setTimeout(function(){throw r})}}function Em(t,n,a){try{var r=t.onCaughtError;r(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(c){setTimeout(function(){throw c})}}function Qu(t,n,a){return a=Aa(a),a.tag=3,a.payload={element:null},a.callback=function(){Tl(t,n)},a}function Tm(t){return t=Aa(t),t.tag=3,t}function bm(t,n,a,r){var c=a.type.getDerivedStateFromError;if(typeof c=="function"){var f=r.value;t.payload=function(){return c(f)},t.callback=function(){Em(n,a,r)}}var g=a.stateNode;g!==null&&typeof g.componentDidCatch=="function"&&(t.callback=function(){Em(n,a,r),typeof c!="function"&&(Ca===null?Ca=new Set([this]):Ca.add(this));var T=r.stack;this.componentDidCatch(r.value,{componentStack:T!==null?T:""})})}function oS(t,n,a,r,c){if(a.flags|=32768,r!==null&&typeof r=="object"&&typeof r.then=="function"){if(n=a.alternate,n!==null&&Vs(n,a,c,!0),a=Qn.current,a!==null){switch(a.tag){case 31:case 13:return ci===null?Bl():a.alternate===null&&$e===0&&($e=3),a.flags&=-257,a.flags|=65536,a.lanes=c,r===fl?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([r]):n.add(r),yf(t,r,c)),!1;case 22:return a.flags|=65536,r===fl?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([r])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([r]):a.add(r)),yf(t,r,c)),!1}throw Error(s(435,a.tag))}return yf(t,r,c),Bl(),!1}if(Ce)return n=Qn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=c,r!==pu&&(t=Error(s(422),{cause:r}),Jr(si(t,a)))):(r!==pu&&(n=Error(s(423),{cause:r}),Jr(si(n,a))),t=t.current.alternate,t.flags|=65536,c&=-c,t.lanes|=c,r=si(r,a),c=Qu(t.stateNode,r,c),bu(t,c),$e!==4&&($e=2)),!1;var f=Error(s(520),{cause:r});if(f=si(f,a),go===null?go=[f]:go.push(f),$e!==4&&($e=2),n===null)return!0;r=si(r,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=c&-c,a.lanes|=t,t=Qu(a.stateNode,r,t),bu(a,t),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(Ca===null||!Ca.has(f))))return a.flags|=65536,c&=-c,a.lanes|=c,c=Tm(c),bm(c,t,a,r),bu(a,c),!1}a=a.return}while(a!==null);return!1}var Ju=Error(s(461)),ln=!1;function Mn(t,n,a,r){n.child=t===null?Dp(n,null,a,r):us(n,t.child,a,r)}function Rm(t,n,a,r,c){a=a.render;var f=n.ref;if("ref"in r){var g={};for(var T in r)T!=="ref"&&(g[T]=r[T])}else g=r;return rs(n),r=Lu(t,n,a,g,f,c),T=Nu(),t!==null&&!ln?(zu(t,n,c),Yi(t,n,c)):(Ce&&T&&hu(n),n.flags|=1,Mn(t,n,r,c),n.child)}function Cm(t,n,a,r,c){if(t===null){var f=a.type;return typeof f=="function"&&!cu(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,wm(t,n,f,r,c)):(t=sl(a.type,null,r,n,n.mode,c),t.ref=n.ref,t.return=n,n.child=t)}if(f=t.child,!sf(t,c)){var g=f.memoizedProps;if(a=a.compare,a=a!==null?a:Kr,a(g,r)&&t.ref===n.ref)return Yi(t,n,c)}return n.flags|=1,t=ki(f,r),t.ref=n.ref,t.return=n,n.child=t}function wm(t,n,a,r,c){if(t!==null){var f=t.memoizedProps;if(Kr(f,r)&&t.ref===n.ref)if(ln=!1,n.pendingProps=r=f,sf(t,c))(t.flags&131072)!==0&&(ln=!0);else return n.lanes=t.lanes,Yi(t,n,c)}return Zu(t,n,a,r,c)}function Dm(t,n,a,r){var c=r.children,f=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,t!==null){for(r=n.child=t.child,c=0;r!==null;)c=c|r.lanes|r.childLanes,r=r.sibling;r=c&~f}else r=0,n.child=null;return Um(t,n,f,a,r)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&cl(n,f!==null?f.cachePool:null),f!==null?Np(n,f):Cu(),zp(n);else return r=n.lanes=536870912,Um(t,n,f!==null?f.baseLanes|a:a,a,r)}else f!==null?(cl(n,f.cachePool),Np(n,f),Ea(),n.memoizedState=null):(t!==null&&cl(n,null),Cu(),Ea());return Mn(t,n,c,a),n.child}function lo(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function Um(t,n,a,r,c){var f=yu();return f=f===null?null:{parent:rn._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},t!==null&&cl(n,null),Cu(),zp(n),t!==null&&Vs(t,n,r,!0),n.childLanes=c,null}function bl(t,n){return n=Cl({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function Lm(t,n,a){return us(n,t.child,null,a),t=bl(n,n.pendingProps),t.flags|=2,Jn(n),n.memoizedState=null,t}function lS(t,n,a){var r=n.pendingProps,c=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(Ce){if(r.mode==="hidden")return t=bl(n,r),n.lanes=536870912,lo(null,t);if(Du(n),(t=Ke)?(t=qg(t,li),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:ma!==null?{id:Di,overflow:Ui}:null,retryLane:536870912,hydrationErrors:null},a=pp(t),a.return=n,n.child=a,An=n,Ke=null)):t=null,t===null)throw va(n);return n.lanes=536870912,null}return bl(n,r)}var f=t.memoizedState;if(f!==null){var g=f.dehydrated;if(Du(n),c)if(n.flags&256)n.flags&=-257,n=Lm(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(s(558));else if(ln||Vs(t,n,a,!1),c=(a&t.childLanes)!==0,ln||c){if(r=je,r!==null&&(g=wi(r,a),g!==0&&g!==f.retryLane))throw f.retryLane=g,ns(t,g),qn(r,t,g),Ju;Bl(),n=Lm(t,n,a)}else t=f.treeContext,Ke=ui(g.nextSibling),An=n,Ce=!0,ga=null,li=!1,t!==null&&vp(n,t),n=bl(n,r),n.flags|=4096;return n}return t=ki(t.child,{mode:r.mode,children:r.children}),t.ref=n.ref,n.child=t,t.return=n,t}function Rl(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(s(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function Zu(t,n,a,r,c){return rs(n),a=Lu(t,n,a,r,void 0,c),r=Nu(),t!==null&&!ln?(zu(t,n,c),Yi(t,n,c)):(Ce&&r&&hu(n),n.flags|=1,Mn(t,n,a,c),n.child)}function Nm(t,n,a,r,c,f){return rs(n),n.updateQueue=null,a=Pp(n,r,a,c),Op(t),r=Nu(),t!==null&&!ln?(zu(t,n,f),Yi(t,n,f)):(Ce&&r&&hu(n),n.flags|=1,Mn(t,n,a,f),n.child)}function zm(t,n,a,r,c){if(rs(n),n.stateNode===null){var f=Fs,g=a.contextType;typeof g=="object"&&g!==null&&(f=yn(g)),f=new a(r,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=Yu,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=r,f.state=n.memoizedState,f.refs={},Eu(n),g=a.contextType,f.context=typeof g=="object"&&g!==null?yn(g):Fs,f.state=n.memoizedState,g=a.getDerivedStateFromProps,typeof g=="function"&&(Ku(n,a,g,r),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(g=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),g!==f.state&&Yu.enqueueReplaceState(f,f.state,null),io(n,r,f,c),no(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!0}else if(t===null){f=n.stateNode;var T=n.memoizedProps,I=hs(a,T);f.props=I;var _=f.context,ut=a.contextType;g=Fs,typeof ut=="object"&&ut!==null&&(g=yn(ut));var pt=a.getDerivedStateFromProps;ut=typeof pt=="function"||typeof f.getSnapshotBeforeUpdate=="function",T=n.pendingProps!==T,ut||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(T||_!==g)&&Sm(n,f,r,g),Sa=!1;var nt=n.memoizedState;f.state=nt,io(n,r,f,c),no(),_=n.memoizedState,T||nt!==_||Sa?(typeof pt=="function"&&(Ku(n,a,pt,r),_=n.memoizedState),(I=Sa||xm(n,a,I,r,nt,_,g))?(ut||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=_),f.props=r,f.state=_,f.context=g,r=I):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!1)}else{f=n.stateNode,Tu(t,n),g=n.memoizedProps,ut=hs(a,g),f.props=ut,pt=n.pendingProps,nt=f.context,_=a.contextType,I=Fs,typeof _=="object"&&_!==null&&(I=yn(_)),T=a.getDerivedStateFromProps,(_=typeof T=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(g!==pt||nt!==I)&&Sm(n,f,r,I),Sa=!1,nt=n.memoizedState,f.state=nt,io(n,r,f,c),no();var rt=n.memoizedState;g!==pt||nt!==rt||Sa||t!==null&&t.dependencies!==null&&ol(t.dependencies)?(typeof T=="function"&&(Ku(n,a,T,r),rt=n.memoizedState),(ut=Sa||xm(n,a,ut,r,nt,rt,I)||t!==null&&t.dependencies!==null&&ol(t.dependencies))?(_||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(r,rt,I),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(r,rt,I)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||g===t.memoizedProps&&nt===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||g===t.memoizedProps&&nt===t.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=rt),f.props=r,f.state=rt,f.context=I,r=ut):(typeof f.componentDidUpdate!="function"||g===t.memoizedProps&&nt===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||g===t.memoizedProps&&nt===t.memoizedState||(n.flags|=1024),r=!1)}return f=r,Rl(t,n),r=(n.flags&128)!==0,f||r?(f=n.stateNode,a=r&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,t!==null&&r?(n.child=us(n,t.child,null,c),n.child=us(n,null,a,c)):Mn(t,n,a,c),n.memoizedState=f.state,t=n.child):t=Yi(t,n,c),t}function Om(t,n,a,r){return as(),n.flags|=256,Mn(t,n,a,r),n.child}var _u={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function $u(t){return{baseLanes:t,cachePool:Ep()}}function tf(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=_n),t}function Pm(t,n,a){var r=n.pendingProps,c=!1,f=(n.flags&128)!==0,g;if((g=f)||(g=t!==null&&t.memoizedState===null?!1:(nn.current&2)!==0),g&&(c=!0,n.flags&=-129),g=(n.flags&32)!==0,n.flags&=-33,t===null){if(Ce){if(c?Ma(n):Ea(),(t=Ke)?(t=qg(t,li),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:ma!==null?{id:Di,overflow:Ui}:null,retryLane:536870912,hydrationErrors:null},a=pp(t),a.return=n,n.child=a,An=n,Ke=null)):t=null,t===null)throw va(n);return Ff(t)?n.lanes=32:n.lanes=536870912,null}var T=r.children;return r=r.fallback,c?(Ea(),c=n.mode,T=Cl({mode:"hidden",children:T},c),r=is(r,c,a,null),T.return=n,r.return=n,T.sibling=r,n.child=T,r=n.child,r.memoizedState=$u(a),r.childLanes=tf(t,g,a),n.memoizedState=_u,lo(null,r)):(Ma(n),ef(n,T))}var I=t.memoizedState;if(I!==null&&(T=I.dehydrated,T!==null)){if(f)n.flags&256?(Ma(n),n.flags&=-257,n=nf(t,n,a)):n.memoizedState!==null?(Ea(),n.child=t.child,n.flags|=128,n=null):(Ea(),T=r.fallback,c=n.mode,r=Cl({mode:"visible",children:r.children},c),T=is(T,c,a,null),T.flags|=2,r.return=n,T.return=n,r.sibling=T,n.child=r,us(n,t.child,null,a),r=n.child,r.memoizedState=$u(a),r.childLanes=tf(t,g,a),n.memoizedState=_u,n=lo(null,r));else if(Ma(n),Ff(T)){if(g=T.nextSibling&&T.nextSibling.dataset,g)var _=g.dgst;g=_,r=Error(s(419)),r.stack="",r.digest=g,Jr({value:r,source:null,stack:null}),n=nf(t,n,a)}else if(ln||Vs(t,n,a,!1),g=(a&t.childLanes)!==0,ln||g){if(g=je,g!==null&&(r=wi(g,a),r!==0&&r!==I.retryLane))throw I.retryLane=r,ns(t,r),qn(g,t,r),Ju;Bf(T)||Bl(),n=nf(t,n,a)}else Bf(T)?(n.flags|=192,n.child=t.child,n=null):(t=I.treeContext,Ke=ui(T.nextSibling),An=n,Ce=!0,ga=null,li=!1,t!==null&&vp(n,t),n=ef(n,r.children),n.flags|=4096);return n}return c?(Ea(),T=r.fallback,c=n.mode,I=t.child,_=I.sibling,r=ki(I,{mode:"hidden",children:r.children}),r.subtreeFlags=I.subtreeFlags&65011712,_!==null?T=ki(_,T):(T=is(T,c,a,null),T.flags|=2),T.return=n,r.return=n,r.sibling=T,n.child=r,lo(null,r),r=n.child,T=t.child.memoizedState,T===null?T=$u(a):(c=T.cachePool,c!==null?(I=rn._currentValue,c=c.parent!==I?{parent:I,pool:I}:c):c=Ep(),T={baseLanes:T.baseLanes|a,cachePool:c}),r.memoizedState=T,r.childLanes=tf(t,g,a),n.memoizedState=_u,lo(t.child,r)):(Ma(n),a=t.child,t=a.sibling,a=ki(a,{mode:"visible",children:r.children}),a.return=n,a.sibling=null,t!==null&&(g=n.deletions,g===null?(n.deletions=[t],n.flags|=16):g.push(t)),n.child=a,n.memoizedState=null,a)}function ef(t,n){return n=Cl({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function Cl(t,n){return t=Yn(22,t,null,n),t.lanes=0,t}function nf(t,n,a){return us(n,t.child,null,a),t=ef(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function Bm(t,n,a){t.lanes|=n;var r=t.alternate;r!==null&&(r.lanes|=n),vu(t.return,n,a)}function af(t,n,a,r,c,f){var g=t.memoizedState;g===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:a,tailMode:c,treeForkCount:f}:(g.isBackwards=n,g.rendering=null,g.renderingStartTime=0,g.last=r,g.tail=a,g.tailMode=c,g.treeForkCount=f)}function Fm(t,n,a){var r=n.pendingProps,c=r.revealOrder,f=r.tail;r=r.children;var g=nn.current,T=(g&2)!==0;if(T?(g=g&1|2,n.flags|=128):g&=1,Et(nn,g),Mn(t,n,r,a),r=Ce?Qr:0,!T&&t!==null&&(t.flags&128)!==0)t:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&Bm(t,a,n);else if(t.tag===19)Bm(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break t;for(;t.sibling===null;){if(t.return===null||t.return===n)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(c){case"forwards":for(a=n.child,c=null;a!==null;)t=a.alternate,t!==null&&ml(t)===null&&(c=a),a=a.sibling;a=c,a===null?(c=n.child,n.child=null):(c=a.sibling,a.sibling=null),af(n,!1,c,a,f,r);break;case"backwards":case"unstable_legacy-backwards":for(a=null,c=n.child,n.child=null;c!==null;){if(t=c.alternate,t!==null&&ml(t)===null){n.child=c;break}t=c.sibling,c.sibling=a,a=c,c=t}af(n,!0,a,null,f,r);break;case"together":af(n,!1,null,null,void 0,r);break;default:n.memoizedState=null}return n.child}function Yi(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),Ra|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(Vs(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(s(153));if(n.child!==null){for(t=n.child,a=ki(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=ki(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function sf(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&ol(t)))}function cS(t,n,a){switch(n.tag){case 3:Bt(n,n.stateNode.containerInfo),xa(n,rn,t.memoizedState.cache),as();break;case 27:case 5:_t(n);break;case 4:Bt(n,n.stateNode.containerInfo);break;case 10:xa(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,Du(n),null;break;case 13:var r=n.memoizedState;if(r!==null)return r.dehydrated!==null?(Ma(n),n.flags|=128,null):(a&n.child.childLanes)!==0?Pm(t,n,a):(Ma(n),t=Yi(t,n,a),t!==null?t.sibling:null);Ma(n);break;case 19:var c=(t.flags&128)!==0;if(r=(a&n.childLanes)!==0,r||(Vs(t,n,a,!1),r=(a&n.childLanes)!==0),c){if(r)return Fm(t,n,a);n.flags|=128}if(c=n.memoizedState,c!==null&&(c.rendering=null,c.tail=null,c.lastEffect=null),Et(nn,nn.current),r)break;return null;case 22:return n.lanes=0,Dm(t,n,a,n.pendingProps);case 24:xa(n,rn,t.memoizedState.cache)}return Yi(t,n,a)}function Im(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)ln=!0;else{if(!sf(t,a)&&(n.flags&128)===0)return ln=!1,cS(t,n,a);ln=(t.flags&131072)!==0}else ln=!1,Ce&&(n.flags&1048576)!==0&&gp(n,Qr,n.index);switch(n.lanes=0,n.tag){case 16:t:{var r=n.pendingProps;if(t=ls(n.elementType),n.type=t,typeof t=="function")cu(t)?(r=hs(t,r),n.tag=1,n=zm(null,n,t,r,a)):(n.tag=0,n=Zu(null,n,t,r,a));else{if(t!=null){var c=t.$$typeof;if(c===L){n.tag=11,n=Rm(null,n,t,r,a);break t}else if(c===F){n.tag=14,n=Cm(null,n,t,r,a);break t}}throw n=lt(t)||t,Error(s(306,n,""))}}return n;case 0:return Zu(t,n,n.type,n.pendingProps,a);case 1:return r=n.type,c=hs(r,n.pendingProps),zm(t,n,r,c,a);case 3:t:{if(Bt(n,n.stateNode.containerInfo),t===null)throw Error(s(387));r=n.pendingProps;var f=n.memoizedState;c=f.element,Tu(t,n),io(n,r,null,a);var g=n.memoizedState;if(r=g.cache,xa(n,rn,r),r!==f.cache&&xu(n,[rn],a,!0),no(),r=g.element,f.isDehydrated)if(f={element:r,isDehydrated:!1,cache:g.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=Om(t,n,r,a);break t}else if(r!==c){c=si(Error(s(424)),n),Jr(c),n=Om(t,n,r,a);break t}else for(t=n.stateNode.containerInfo,t.nodeType===9?t=t.body:t=t.nodeName==="HTML"?t.ownerDocument.body:t,Ke=ui(t.firstChild),An=n,Ce=!0,ga=null,li=!0,a=Dp(n,null,r,a),n.child=a;a;)a.flags=a.flags&-3|4096,a=a.sibling;else{if(as(),r===c){n=Yi(t,n,a);break t}Mn(t,n,r,a)}n=n.child}return n;case 26:return Rl(t,n),t===null?(a=Qg(n.type,null,n.pendingProps,null))?n.memoizedState=a:Ce||(a=n.type,t=n.pendingProps,r=ql(Ct.current).createElement(a),r[Je]=n,r[xn]=t,En(r,a,t),q(r),n.stateNode=r):n.memoizedState=Qg(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return _t(n),t===null&&Ce&&(r=n.stateNode=Wg(n.type,n.pendingProps,Ct.current),An=n,li=!0,c=Ke,La(n.type)?(If=c,Ke=ui(r.firstChild)):Ke=c),Mn(t,n,n.pendingProps.children,a),Rl(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&Ce&&((c=r=Ke)&&(r=GS(r,n.type,n.pendingProps,li),r!==null?(n.stateNode=r,An=n,Ke=ui(r.firstChild),li=!1,c=!0):c=!1),c||va(n)),_t(n),c=n.type,f=n.pendingProps,g=t!==null?t.memoizedProps:null,r=f.children,zf(c,f)?r=null:g!==null&&zf(c,g)&&(n.flags|=32),n.memoizedState!==null&&(c=Lu(t,n,tS,null,null,a),To._currentValue=c),Rl(t,n),Mn(t,n,r,a),n.child;case 6:return t===null&&Ce&&((t=a=Ke)&&(a=HS(a,n.pendingProps,li),a!==null?(n.stateNode=a,An=n,Ke=null,t=!0):t=!1),t||va(n)),null;case 13:return Pm(t,n,a);case 4:return Bt(n,n.stateNode.containerInfo),r=n.pendingProps,t===null?n.child=us(n,null,r,a):Mn(t,n,r,a),n.child;case 11:return Rm(t,n,n.type,n.pendingProps,a);case 7:return Mn(t,n,n.pendingProps,a),n.child;case 8:return Mn(t,n,n.pendingProps.children,a),n.child;case 12:return Mn(t,n,n.pendingProps.children,a),n.child;case 10:return r=n.pendingProps,xa(n,n.type,r.value),Mn(t,n,r.children,a),n.child;case 9:return c=n.type._context,r=n.pendingProps.children,rs(n),c=yn(c),r=r(c),n.flags|=1,Mn(t,n,r,a),n.child;case 14:return Cm(t,n,n.type,n.pendingProps,a);case 15:return wm(t,n,n.type,n.pendingProps,a);case 19:return Fm(t,n,a);case 31:return lS(t,n,a);case 22:return Dm(t,n,a,n.pendingProps);case 24:return rs(n),r=yn(rn),t===null?(c=yu(),c===null&&(c=je,f=Su(),c.pooledCache=f,f.refCount++,f!==null&&(c.pooledCacheLanes|=a),c=f),n.memoizedState={parent:r,cache:c},Eu(n),xa(n,rn,c)):((t.lanes&a)!==0&&(Tu(t,n),io(n,null,null,a),no()),c=t.memoizedState,f=n.memoizedState,c.parent!==r?(c={parent:r,cache:r},n.memoizedState=c,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=c),xa(n,rn,r)):(r=f.cache,xa(n,rn,r),r!==c.cache&&xu(n,[rn],a,!0))),Mn(t,n,n.pendingProps.children,a),n.child;case 29:throw n.pendingProps}throw Error(s(156,n.tag))}function Qi(t){t.flags|=4}function rf(t,n,a,r,c){if((n=(t.mode&32)!==0)&&(n=!1),n){if(t.flags|=16777216,(c&335544128)===c)if(t.stateNode.complete)t.flags|=8192;else if(fg())t.flags|=8192;else throw cs=fl,Mu}else t.flags&=-16777217}function Gm(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!tv(n))if(fg())t.flags|=8192;else throw cs=fl,Mu}function wl(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?Ie():536870912,t.lanes|=n,$s|=n)}function co(t,n){if(!Ce)switch(t.tailMode){case"hidden":n=t.tail;for(var a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null;break;case"collapsed":a=t.tail;for(var r=null;a!==null;)a.alternate!==null&&(r=a),a=a.sibling;r===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:r.sibling=null}}function Ye(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,r=0;if(n)for(var c=t.child;c!==null;)a|=c.lanes|c.childLanes,r|=c.subtreeFlags&65011712,r|=c.flags&65011712,c.return=t,c=c.sibling;else for(c=t.child;c!==null;)a|=c.lanes|c.childLanes,r|=c.subtreeFlags,r|=c.flags,c.return=t,c=c.sibling;return t.subtreeFlags|=r,t.childLanes=a,n}function uS(t,n,a){var r=n.pendingProps;switch(du(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Ye(n),null;case 1:return Ye(n),null;case 3:return a=n.stateNode,r=null,t!==null&&(r=t.memoizedState.cache),n.memoizedState.cache!==r&&(n.flags|=2048),ji(rn),Zt(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(Hs(n)?Qi(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,mu())),Ye(n),null;case 26:var c=n.type,f=n.memoizedState;return t===null?(Qi(n),f!==null?(Ye(n),Gm(n,f)):(Ye(n),rf(n,c,null,r,a))):f?f!==t.memoizedState?(Qi(n),Ye(n),Gm(n,f)):(Ye(n),n.flags&=-16777217):(t=t.memoizedProps,t!==r&&Qi(n),Ye(n),rf(n,c,t,r,a)),null;case 27:if(Se(n),a=Ct.current,c=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==r&&Qi(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return Ye(n),null}t=Q.current,Hs(n)?xp(n):(t=Wg(c,r,a),n.stateNode=t,Qi(n))}return Ye(n),null;case 5:if(Se(n),c=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==r&&Qi(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return Ye(n),null}if(f=Q.current,Hs(n))xp(n);else{var g=ql(Ct.current);switch(f){case 1:f=g.createElementNS("http://www.w3.org/2000/svg",c);break;case 2:f=g.createElementNS("http://www.w3.org/1998/Math/MathML",c);break;default:switch(c){case"svg":f=g.createElementNS("http://www.w3.org/2000/svg",c);break;case"math":f=g.createElementNS("http://www.w3.org/1998/Math/MathML",c);break;case"script":f=g.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof r.is=="string"?g.createElement("select",{is:r.is}):g.createElement("select"),r.multiple?f.multiple=!0:r.size&&(f.size=r.size);break;default:f=typeof r.is=="string"?g.createElement(c,{is:r.is}):g.createElement(c)}}f[Je]=n,f[xn]=r;t:for(g=n.child;g!==null;){if(g.tag===5||g.tag===6)f.appendChild(g.stateNode);else if(g.tag!==4&&g.tag!==27&&g.child!==null){g.child.return=g,g=g.child;continue}if(g===n)break t;for(;g.sibling===null;){if(g.return===null||g.return===n)break t;g=g.return}g.sibling.return=g.return,g=g.sibling}n.stateNode=f;t:switch(En(f,c,r),c){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break t;case"img":r=!0;break t;default:r=!1}r&&Qi(n)}}return Ye(n),rf(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==r&&Qi(n);else{if(typeof r!="string"&&n.stateNode===null)throw Error(s(166));if(t=Ct.current,Hs(n)){if(t=n.stateNode,a=n.memoizedProps,r=null,c=An,c!==null)switch(c.tag){case 27:case 5:r=c.memoizedProps}t[Je]=n,t=!!(t.nodeValue===a||r!==null&&r.suppressHydrationWarning===!0||Pg(t.nodeValue,a)),t||va(n,!0)}else t=ql(t).createTextNode(r),t[Je]=n,n.stateNode=t}return Ye(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(r=Hs(n),a!==null){if(t===null){if(!r)throw Error(s(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(557));t[Je]=n}else as(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Ye(n),t=!1}else a=mu(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?(Jn(n),n):(Jn(n),null);if((n.flags&128)!==0)throw Error(s(558))}return Ye(n),null;case 13:if(r=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(c=Hs(n),r!==null&&r.dehydrated!==null){if(t===null){if(!c)throw Error(s(318));if(c=n.memoizedState,c=c!==null?c.dehydrated:null,!c)throw Error(s(317));c[Je]=n}else as(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Ye(n),c=!1}else c=mu(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=c),c=!0;if(!c)return n.flags&256?(Jn(n),n):(Jn(n),null)}return Jn(n),(n.flags&128)!==0?(n.lanes=a,n):(a=r!==null,t=t!==null&&t.memoizedState!==null,a&&(r=n.child,c=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(c=r.alternate.memoizedState.cachePool.pool),f=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(f=r.memoizedState.cachePool.pool),f!==c&&(r.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),wl(n,n.updateQueue),Ye(n),null);case 4:return Zt(),t===null&&wf(n.stateNode.containerInfo),Ye(n),null;case 10:return ji(n.type),Ye(n),null;case 19:if($(nn),r=n.memoizedState,r===null)return Ye(n),null;if(c=(n.flags&128)!==0,f=r.rendering,f===null)if(c)co(r,!1);else{if($e!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(f=ml(t),f!==null){for(n.flags|=128,co(r,!1),t=f.updateQueue,n.updateQueue=t,wl(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)dp(a,t),a=a.sibling;return Et(nn,nn.current&1|2),Ce&&qi(n,r.treeForkCount),n.child}t=t.sibling}r.tail!==null&&E()>zl&&(n.flags|=128,c=!0,co(r,!1),n.lanes=4194304)}else{if(!c)if(t=ml(f),t!==null){if(n.flags|=128,c=!0,t=t.updateQueue,n.updateQueue=t,wl(n,t),co(r,!0),r.tail===null&&r.tailMode==="hidden"&&!f.alternate&&!Ce)return Ye(n),null}else 2*E()-r.renderingStartTime>zl&&a!==536870912&&(n.flags|=128,c=!0,co(r,!1),n.lanes=4194304);r.isBackwards?(f.sibling=n.child,n.child=f):(t=r.last,t!==null?t.sibling=f:n.child=f,r.last=f)}return r.tail!==null?(t=r.tail,r.rendering=t,r.tail=t.sibling,r.renderingStartTime=E(),t.sibling=null,a=nn.current,Et(nn,c?a&1|2:a&1),Ce&&qi(n,r.treeForkCount),t):(Ye(n),null);case 22:case 23:return Jn(n),wu(),r=n.memoizedState!==null,t!==null?t.memoizedState!==null!==r&&(n.flags|=8192):r&&(n.flags|=8192),r?(a&536870912)!==0&&(n.flags&128)===0&&(Ye(n),n.subtreeFlags&6&&(n.flags|=8192)):Ye(n),a=n.updateQueue,a!==null&&wl(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),r=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(r=n.memoizedState.cachePool.pool),r!==a&&(n.flags|=2048),t!==null&&$(os),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),ji(rn),Ye(n),null;case 25:return null;case 30:return null}throw Error(s(156,n.tag))}function fS(t,n){switch(du(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return ji(rn),Zt(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return Se(n),null;case 31:if(n.memoizedState!==null){if(Jn(n),n.alternate===null)throw Error(s(340));as()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if(Jn(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(s(340));as()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return $(nn),null;case 4:return Zt(),null;case 10:return ji(n.type),null;case 22:case 23:return Jn(n),wu(),t!==null&&$(os),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return ji(rn),null;case 25:return null;default:return null}}function Hm(t,n){switch(du(n),n.tag){case 3:ji(rn),Zt();break;case 26:case 27:case 5:Se(n);break;case 4:Zt();break;case 31:n.memoizedState!==null&&Jn(n);break;case 13:Jn(n);break;case 19:$(nn);break;case 10:ji(n.type);break;case 22:case 23:Jn(n),wu(),t!==null&&$(os);break;case 24:ji(rn)}}function uo(t,n){try{var a=n.updateQueue,r=a!==null?a.lastEffect:null;if(r!==null){var c=r.next;a=c;do{if((a.tag&t)===t){r=void 0;var f=a.create,g=a.inst;r=f(),g.destroy=r}a=a.next}while(a!==c)}}catch(T){Be(n,n.return,T)}}function Ta(t,n,a){try{var r=n.updateQueue,c=r!==null?r.lastEffect:null;if(c!==null){var f=c.next;r=f;do{if((r.tag&t)===t){var g=r.inst,T=g.destroy;if(T!==void 0){g.destroy=void 0,c=n;var I=a,_=T;try{_()}catch(ut){Be(c,I,ut)}}}r=r.next}while(r!==f)}}catch(ut){Be(n,n.return,ut)}}function Vm(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{Lp(n,a)}catch(r){Be(t,t.return,r)}}}function km(t,n,a){a.props=hs(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(r){Be(t,n,r)}}function fo(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var r=t.stateNode;break;case 30:r=t.stateNode;break;default:r=t.stateNode}typeof a=="function"?t.refCleanup=a(r):a.current=r}}catch(c){Be(t,n,c)}}function Li(t,n){var a=t.ref,r=t.refCleanup;if(a!==null)if(typeof r=="function")try{r()}catch(c){Be(t,n,c)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(c){Be(t,n,c)}else a.current=null}function qm(t){var n=t.type,a=t.memoizedProps,r=t.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&r.focus();break t;case"img":a.src?r.src=a.src:a.srcSet&&(r.srcset=a.srcSet)}}catch(c){Be(t,t.return,c)}}function of(t,n,a){try{var r=t.stateNode;zS(r,t.type,a,n),r[xn]=n}catch(c){Be(t,t.return,c)}}function Xm(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&La(t.type)||t.tag===4}function lf(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||Xm(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&La(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function cf(t,n,a){var r=t.tag;if(r===5||r===6)t=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(t,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(t),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=Hi));else if(r!==4&&(r===27&&La(t.type)&&(a=t.stateNode,n=null),t=t.child,t!==null))for(cf(t,n,a),t=t.sibling;t!==null;)cf(t,n,a),t=t.sibling}function Dl(t,n,a){var r=t.tag;if(r===5||r===6)t=t.stateNode,n?a.insertBefore(t,n):a.appendChild(t);else if(r!==4&&(r===27&&La(t.type)&&(a=t.stateNode),t=t.child,t!==null))for(Dl(t,n,a),t=t.sibling;t!==null;)Dl(t,n,a),t=t.sibling}function jm(t){var n=t.stateNode,a=t.memoizedProps;try{for(var r=t.type,c=n.attributes;c.length;)n.removeAttributeNode(c[0]);En(n,r,a),n[Je]=t,n[xn]=a}catch(f){Be(t,t.return,f)}}var Ji=!1,cn=!1,uf=!1,Wm=typeof WeakSet=="function"?WeakSet:Set,mn=null;function hS(t,n){if(t=t.containerInfo,Lf=Jl,t=ap(t),nu(t)){if("selectionStart"in t)var a={start:t.selectionStart,end:t.selectionEnd};else t:{a=(a=t.ownerDocument)&&a.defaultView||window;var r=a.getSelection&&a.getSelection();if(r&&r.rangeCount!==0){a=r.anchorNode;var c=r.anchorOffset,f=r.focusNode;r=r.focusOffset;try{a.nodeType,f.nodeType}catch{a=null;break t}var g=0,T=-1,I=-1,_=0,ut=0,pt=t,nt=null;e:for(;;){for(var rt;pt!==a||c!==0&&pt.nodeType!==3||(T=g+c),pt!==f||r!==0&&pt.nodeType!==3||(I=g+r),pt.nodeType===3&&(g+=pt.nodeValue.length),(rt=pt.firstChild)!==null;)nt=pt,pt=rt;for(;;){if(pt===t)break e;if(nt===a&&++_===c&&(T=g),nt===f&&++ut===r&&(I=g),(rt=pt.nextSibling)!==null)break;pt=nt,nt=pt.parentNode}pt=rt}a=T===-1||I===-1?null:{start:T,end:I}}else a=null}a=a||{start:0,end:0}}else a=null;for(Nf={focusedElem:t,selectionRange:a},Jl=!1,mn=n;mn!==null;)if(n=mn,t=n.child,(n.subtreeFlags&1028)!==0&&t!==null)t.return=n,mn=t;else for(;mn!==null;){switch(n=mn,f=n.alternate,t=n.flags,n.tag){case 0:if((t&4)!==0&&(t=n.updateQueue,t=t!==null?t.events:null,t!==null))for(a=0;a<t.length;a++)c=t[a],c.ref.impl=c.nextImpl;break;case 11:case 15:break;case 1:if((t&1024)!==0&&f!==null){t=void 0,a=n,c=f.memoizedProps,f=f.memoizedState,r=a.stateNode;try{var Vt=hs(a.type,c);t=r.getSnapshotBeforeUpdate(Vt,f),r.__reactInternalSnapshotBeforeUpdate=t}catch(ee){Be(a,a.return,ee)}}break;case 3:if((t&1024)!==0){if(t=n.stateNode.containerInfo,a=t.nodeType,a===9)Pf(t);else if(a===1)switch(t.nodeName){case"HEAD":case"HTML":case"BODY":Pf(t);break;default:t.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if((t&1024)!==0)throw Error(s(163))}if(t=n.sibling,t!==null){t.return=n.return,mn=t;break}mn=n.return}}function Km(t,n,a){var r=a.flags;switch(a.tag){case 0:case 11:case 15:_i(t,a),r&4&&uo(5,a);break;case 1:if(_i(t,a),r&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(g){Be(a,a.return,g)}else{var c=hs(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(c,n,t.__reactInternalSnapshotBeforeUpdate)}catch(g){Be(a,a.return,g)}}r&64&&Vm(a),r&512&&fo(a,a.return);break;case 3:if(_i(t,a),r&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Lp(t,n)}catch(g){Be(a,a.return,g)}}break;case 27:n===null&&r&4&&jm(a);case 26:case 5:_i(t,a),n===null&&r&4&&qm(a),r&512&&fo(a,a.return);break;case 12:_i(t,a);break;case 31:_i(t,a),r&4&&Jm(t,a);break;case 13:_i(t,a),r&4&&Zm(t,a),r&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=yS.bind(null,a),VS(t,a))));break;case 22:if(r=a.memoizedState!==null||Ji,!r){n=n!==null&&n.memoizedState!==null||cn,c=Ji;var f=cn;Ji=r,(cn=n)&&!f?$i(t,a,(a.subtreeFlags&8772)!==0):_i(t,a),Ji=c,cn=f}break;case 30:break;default:_i(t,a)}}function Ym(t){var n=t.alternate;n!==null&&(t.alternate=null,Ym(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&Gr(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var Qe=null,Gn=!1;function Zi(t,n,a){for(a=a.child;a!==null;)Qm(t,n,a),a=a.sibling}function Qm(t,n,a){if(Ut&&typeof Ut.onCommitFiberUnmount=="function")try{Ut.onCommitFiberUnmount(yt,a)}catch{}switch(a.tag){case 26:cn||Li(a,n),Zi(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:cn||Li(a,n);var r=Qe,c=Gn;La(a.type)&&(Qe=a.stateNode,Gn=!1),Zi(t,n,a),yo(a.stateNode),Qe=r,Gn=c;break;case 5:cn||Li(a,n);case 6:if(r=Qe,c=Gn,Qe=null,Zi(t,n,a),Qe=r,Gn=c,Qe!==null)if(Gn)try{(Qe.nodeType===9?Qe.body:Qe.nodeName==="HTML"?Qe.ownerDocument.body:Qe).removeChild(a.stateNode)}catch(f){Be(a,n,f)}else try{Qe.removeChild(a.stateNode)}catch(f){Be(a,n,f)}break;case 18:Qe!==null&&(Gn?(t=Qe,Vg(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),or(t)):Vg(Qe,a.stateNode));break;case 4:r=Qe,c=Gn,Qe=a.stateNode.containerInfo,Gn=!0,Zi(t,n,a),Qe=r,Gn=c;break;case 0:case 11:case 14:case 15:Ta(2,a,n),cn||Ta(4,a,n),Zi(t,n,a);break;case 1:cn||(Li(a,n),r=a.stateNode,typeof r.componentWillUnmount=="function"&&km(a,n,r)),Zi(t,n,a);break;case 21:Zi(t,n,a);break;case 22:cn=(r=cn)||a.memoizedState!==null,Zi(t,n,a),cn=r;break;default:Zi(t,n,a)}}function Jm(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{or(t)}catch(a){Be(n,n.return,a)}}}function Zm(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{or(t)}catch(a){Be(n,n.return,a)}}function dS(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new Wm),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new Wm),n;default:throw Error(s(435,t.tag))}}function Ul(t,n){var a=dS(t);n.forEach(function(r){if(!a.has(r)){a.add(r);var c=MS.bind(null,t,r);r.then(c,c)}})}function Hn(t,n){var a=n.deletions;if(a!==null)for(var r=0;r<a.length;r++){var c=a[r],f=t,g=n,T=g;t:for(;T!==null;){switch(T.tag){case 27:if(La(T.type)){Qe=T.stateNode,Gn=!1;break t}break;case 5:Qe=T.stateNode,Gn=!1;break t;case 3:case 4:Qe=T.stateNode.containerInfo,Gn=!0;break t}T=T.return}if(Qe===null)throw Error(s(160));Qm(f,g,c),Qe=null,Gn=!1,f=c.alternate,f!==null&&(f.return=null),c.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)_m(n,t),n=n.sibling}var Si=null;function _m(t,n){var a=t.alternate,r=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:Hn(n,t),Vn(t),r&4&&(Ta(3,t,t.return),uo(3,t),Ta(5,t,t.return));break;case 1:Hn(n,t),Vn(t),r&512&&(cn||a===null||Li(a,a.return)),r&64&&Ji&&(t=t.updateQueue,t!==null&&(r=t.callbacks,r!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?r:a.concat(r))));break;case 26:var c=Si;if(Hn(n,t),Vn(t),r&512&&(cn||a===null||Li(a,a.return)),r&4){var f=a!==null?a.memoizedState:null;if(r=t.memoizedState,a===null)if(r===null)if(t.stateNode===null){t:{r=t.type,a=t.memoizedProps,c=c.ownerDocument||c;e:switch(r){case"title":f=c.getElementsByTagName("title")[0],(!f||f[_a]||f[Je]||f.namespaceURI==="http://www.w3.org/2000/svg"||f.hasAttribute("itemprop"))&&(f=c.createElement(r),c.head.insertBefore(f,c.querySelector("head > title"))),En(f,r,a),f[Je]=t,q(f),r=f;break t;case"link":var g=_g("link","href",c).get(r+(a.href||""));if(g){for(var T=0;T<g.length;T++)if(f=g[T],f.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&f.getAttribute("rel")===(a.rel==null?null:a.rel)&&f.getAttribute("title")===(a.title==null?null:a.title)&&f.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){g.splice(T,1);break e}}f=c.createElement(r),En(f,r,a),c.head.appendChild(f);break;case"meta":if(g=_g("meta","content",c).get(r+(a.content||""))){for(T=0;T<g.length;T++)if(f=g[T],f.getAttribute("content")===(a.content==null?null:""+a.content)&&f.getAttribute("name")===(a.name==null?null:a.name)&&f.getAttribute("property")===(a.property==null?null:a.property)&&f.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&f.getAttribute("charset")===(a.charSet==null?null:a.charSet)){g.splice(T,1);break e}}f=c.createElement(r),En(f,r,a),c.head.appendChild(f);break;default:throw Error(s(468,r))}f[Je]=t,q(f),r=f}t.stateNode=r}else $g(c,t.type,t.stateNode);else t.stateNode=Zg(c,r,t.memoizedProps);else f!==r?(f===null?a.stateNode!==null&&(a=a.stateNode,a.parentNode.removeChild(a)):f.count--,r===null?$g(c,t.type,t.stateNode):Zg(c,r,t.memoizedProps)):r===null&&t.stateNode!==null&&of(t,t.memoizedProps,a.memoizedProps)}break;case 27:Hn(n,t),Vn(t),r&512&&(cn||a===null||Li(a,a.return)),a!==null&&r&4&&of(t,t.memoizedProps,a.memoizedProps);break;case 5:if(Hn(n,t),Vn(t),r&512&&(cn||a===null||Li(a,a.return)),t.flags&32){c=t.stateNode;try{Fn(c,"")}catch(Vt){Be(t,t.return,Vt)}}r&4&&t.stateNode!=null&&(c=t.memoizedProps,of(t,c,a!==null?a.memoizedProps:c)),r&1024&&(uf=!0);break;case 6:if(Hn(n,t),Vn(t),r&4){if(t.stateNode===null)throw Error(s(162));r=t.memoizedProps,a=t.stateNode;try{a.nodeValue=r}catch(Vt){Be(t,t.return,Vt)}}break;case 3:if(Wl=null,c=Si,Si=Xl(n.containerInfo),Hn(n,t),Si=c,Vn(t),r&4&&a!==null&&a.memoizedState.isDehydrated)try{or(n.containerInfo)}catch(Vt){Be(t,t.return,Vt)}uf&&(uf=!1,$m(t));break;case 4:r=Si,Si=Xl(t.stateNode.containerInfo),Hn(n,t),Vn(t),Si=r;break;case 12:Hn(n,t),Vn(t);break;case 31:Hn(n,t),Vn(t),r&4&&(r=t.updateQueue,r!==null&&(t.updateQueue=null,Ul(t,r)));break;case 13:Hn(n,t),Vn(t),t.child.flags&8192&&t.memoizedState!==null!=(a!==null&&a.memoizedState!==null)&&(Nl=E()),r&4&&(r=t.updateQueue,r!==null&&(t.updateQueue=null,Ul(t,r)));break;case 22:c=t.memoizedState!==null;var I=a!==null&&a.memoizedState!==null,_=Ji,ut=cn;if(Ji=_||c,cn=ut||I,Hn(n,t),cn=ut,Ji=_,Vn(t),r&8192)t:for(n=t.stateNode,n._visibility=c?n._visibility&-2:n._visibility|1,c&&(a===null||I||Ji||cn||ds(t)),a=null,n=t;;){if(n.tag===5||n.tag===26){if(a===null){I=a=n;try{if(f=I.stateNode,c)g=f.style,typeof g.setProperty=="function"?g.setProperty("display","none","important"):g.display="none";else{T=I.stateNode;var pt=I.memoizedProps.style,nt=pt!=null&&pt.hasOwnProperty("display")?pt.display:null;T.style.display=nt==null||typeof nt=="boolean"?"":(""+nt).trim()}}catch(Vt){Be(I,I.return,Vt)}}}else if(n.tag===6){if(a===null){I=n;try{I.stateNode.nodeValue=c?"":I.memoizedProps}catch(Vt){Be(I,I.return,Vt)}}}else if(n.tag===18){if(a===null){I=n;try{var rt=I.stateNode;c?kg(rt,!0):kg(I.stateNode,!1)}catch(Vt){Be(I,I.return,Vt)}}}else if((n.tag!==22&&n.tag!==23||n.memoizedState===null||n===t)&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break t;for(;n.sibling===null;){if(n.return===null||n.return===t)break t;a===n&&(a=null),n=n.return}a===n&&(a=null),n.sibling.return=n.return,n=n.sibling}r&4&&(r=t.updateQueue,r!==null&&(a=r.retryQueue,a!==null&&(r.retryQueue=null,Ul(t,a))));break;case 19:Hn(n,t),Vn(t),r&4&&(r=t.updateQueue,r!==null&&(t.updateQueue=null,Ul(t,r)));break;case 30:break;case 21:break;default:Hn(n,t),Vn(t)}}function Vn(t){var n=t.flags;if(n&2){try{for(var a,r=t.return;r!==null;){if(Xm(r)){a=r;break}r=r.return}if(a==null)throw Error(s(160));switch(a.tag){case 27:var c=a.stateNode,f=lf(t);Dl(t,f,c);break;case 5:var g=a.stateNode;a.flags&32&&(Fn(g,""),a.flags&=-33);var T=lf(t);Dl(t,T,g);break;case 3:case 4:var I=a.stateNode.containerInfo,_=lf(t);cf(t,_,I);break;default:throw Error(s(161))}}catch(ut){Be(t,t.return,ut)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function $m(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;$m(n),n.tag===5&&n.flags&1024&&n.stateNode.reset(),t=t.sibling}}function _i(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)Km(t,n.alternate,n),n=n.sibling}function ds(t){for(t=t.child;t!==null;){var n=t;switch(n.tag){case 0:case 11:case 14:case 15:Ta(4,n,n.return),ds(n);break;case 1:Li(n,n.return);var a=n.stateNode;typeof a.componentWillUnmount=="function"&&km(n,n.return,a),ds(n);break;case 27:yo(n.stateNode);case 26:case 5:Li(n,n.return),ds(n);break;case 22:n.memoizedState===null&&ds(n);break;case 30:ds(n);break;default:ds(n)}t=t.sibling}}function $i(t,n,a){for(a=a&&(n.subtreeFlags&8772)!==0,n=n.child;n!==null;){var r=n.alternate,c=t,f=n,g=f.flags;switch(f.tag){case 0:case 11:case 15:$i(c,f,a),uo(4,f);break;case 1:if($i(c,f,a),r=f,c=r.stateNode,typeof c.componentDidMount=="function")try{c.componentDidMount()}catch(_){Be(r,r.return,_)}if(r=f,c=r.updateQueue,c!==null){var T=r.stateNode;try{var I=c.shared.hiddenCallbacks;if(I!==null)for(c.shared.hiddenCallbacks=null,c=0;c<I.length;c++)Up(I[c],T)}catch(_){Be(r,r.return,_)}}a&&g&64&&Vm(f),fo(f,f.return);break;case 27:jm(f);case 26:case 5:$i(c,f,a),a&&r===null&&g&4&&qm(f),fo(f,f.return);break;case 12:$i(c,f,a);break;case 31:$i(c,f,a),a&&g&4&&Jm(c,f);break;case 13:$i(c,f,a),a&&g&4&&Zm(c,f);break;case 22:f.memoizedState===null&&$i(c,f,a),fo(f,f.return);break;case 30:break;default:$i(c,f,a)}n=n.sibling}}function ff(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&Zr(a))}function hf(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&Zr(t))}function Ai(t,n,a,r){if(n.subtreeFlags&10256)for(n=n.child;n!==null;)tg(t,n,a,r),n=n.sibling}function tg(t,n,a,r){var c=n.flags;switch(n.tag){case 0:case 11:case 15:Ai(t,n,a,r),c&2048&&uo(9,n);break;case 1:Ai(t,n,a,r);break;case 3:Ai(t,n,a,r),c&2048&&(t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&Zr(t)));break;case 12:if(c&2048){Ai(t,n,a,r),t=n.stateNode;try{var f=n.memoizedProps,g=f.id,T=f.onPostCommit;typeof T=="function"&&T(g,n.alternate===null?"mount":"update",t.passiveEffectDuration,-0)}catch(I){Be(n,n.return,I)}}else Ai(t,n,a,r);break;case 31:Ai(t,n,a,r);break;case 13:Ai(t,n,a,r);break;case 23:break;case 22:f=n.stateNode,g=n.alternate,n.memoizedState!==null?f._visibility&2?Ai(t,n,a,r):ho(t,n):f._visibility&2?Ai(t,n,a,r):(f._visibility|=2,Js(t,n,a,r,(n.subtreeFlags&10256)!==0||!1)),c&2048&&ff(g,n);break;case 24:Ai(t,n,a,r),c&2048&&hf(n.alternate,n);break;default:Ai(t,n,a,r)}}function Js(t,n,a,r,c){for(c=c&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=t,g=n,T=a,I=r,_=g.flags;switch(g.tag){case 0:case 11:case 15:Js(f,g,T,I,c),uo(8,g);break;case 23:break;case 22:var ut=g.stateNode;g.memoizedState!==null?ut._visibility&2?Js(f,g,T,I,c):ho(f,g):(ut._visibility|=2,Js(f,g,T,I,c)),c&&_&2048&&ff(g.alternate,g);break;case 24:Js(f,g,T,I,c),c&&_&2048&&hf(g.alternate,g);break;default:Js(f,g,T,I,c)}n=n.sibling}}function ho(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,r=n,c=r.flags;switch(r.tag){case 22:ho(a,r),c&2048&&ff(r.alternate,r);break;case 24:ho(a,r),c&2048&&hf(r.alternate,r);break;default:ho(a,r)}n=n.sibling}}var po=8192;function Zs(t,n,a){if(t.subtreeFlags&po)for(t=t.child;t!==null;)eg(t,n,a),t=t.sibling}function eg(t,n,a){switch(t.tag){case 26:Zs(t,n,a),t.flags&po&&t.memoizedState!==null&&$S(a,Si,t.memoizedState,t.memoizedProps);break;case 5:Zs(t,n,a);break;case 3:case 4:var r=Si;Si=Xl(t.stateNode.containerInfo),Zs(t,n,a),Si=r;break;case 22:t.memoizedState===null&&(r=t.alternate,r!==null&&r.memoizedState!==null?(r=po,po=16777216,Zs(t,n,a),po=r):Zs(t,n,a));break;default:Zs(t,n,a)}}function ng(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function mo(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];mn=r,ag(r,t)}ng(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)ig(t),t=t.sibling}function ig(t){switch(t.tag){case 0:case 11:case 15:mo(t),t.flags&2048&&Ta(9,t,t.return);break;case 3:mo(t);break;case 12:mo(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Ll(t)):mo(t);break;default:mo(t)}}function Ll(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];mn=r,ag(r,t)}ng(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:Ta(8,n,n.return),Ll(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Ll(n));break;default:Ll(n)}t=t.sibling}}function ag(t,n){for(;mn!==null;){var a=mn;switch(a.tag){case 0:case 11:case 15:Ta(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var r=a.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:Zr(a.memoizedState.cache)}if(r=a.child,r!==null)r.return=a,mn=r;else t:for(a=t;mn!==null;){r=mn;var c=r.sibling,f=r.return;if(Ym(r),r===a){mn=null;break t}if(c!==null){c.return=f,mn=c;break t}mn=f}}}var pS={getCacheForType:function(t){var n=yn(rn),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return yn(rn).controller.signal}},mS=typeof WeakMap=="function"?WeakMap:Map,Oe=0,je=null,Ae=null,Ee=0,Pe=0,Zn=null,ba=!1,_s=!1,df=!1,ta=0,$e=0,Ra=0,ps=0,pf=0,_n=0,$s=0,go=null,kn=null,mf=!1,Nl=0,sg=0,zl=1/0,Ol=null,Ca=null,fn=0,wa=null,tr=null,ea=0,gf=0,vf=null,rg=null,vo=0,xf=null;function $n(){return(Oe&2)!==0&&Ee!==0?Ee&-Ee:B.T!==null?Tf():Fr()}function og(){if(_n===0)if((Ee&536870912)===0||Ce){var t=bt;bt<<=1,(bt&3932160)===0&&(bt=262144),_n=t}else _n=536870912;return t=Qn.current,t!==null&&(t.flags|=32),_n}function qn(t,n,a){(t===je&&(Pe===2||Pe===9)||t.cancelPendingCommit!==null)&&(er(t,0),Da(t,Ee,_n,!1)),vn(t,a),((Oe&2)===0||t!==je)&&(t===je&&((Oe&2)===0&&(ps|=a),$e===4&&Da(t,Ee,_n,!1)),Ni(t))}function lg(t,n,a){if((Oe&6)!==0)throw Error(s(327));var r=!a&&(n&127)===0&&(n&t.expiredLanes)===0||Ht(t,n),c=r?xS(t,n):Af(t,n,!0),f=r;do{if(c===0){_s&&!r&&Da(t,n,0,!1);break}else{if(a=t.current.alternate,f&&!gS(a)){c=Af(t,n,!1),f=!1;continue}if(c===2){if(f=n,t.errorRecoveryDisabledLanes&f)var g=0;else g=t.pendingLanes&-536870913,g=g!==0?g:g&536870912?536870912:0;if(g!==0){n=g;t:{var T=t;c=go;var I=T.current.memoizedState.isDehydrated;if(I&&(er(T,g).flags|=256),g=Af(T,g,!1),g!==2){if(df&&!I){T.errorRecoveryDisabledLanes|=f,ps|=f,c=4;break t}f=kn,kn=c,f!==null&&(kn===null?kn=f:kn.push.apply(kn,f))}c=g}if(f=!1,c!==2)continue}}if(c===1){er(t,0),Da(t,n,0,!0);break}t:{switch(r=t,f=c,f){case 0:case 1:throw Error(s(345));case 4:if((n&4194048)!==n)break;case 6:Da(r,n,_n,!ba);break t;case 2:kn=null;break;case 3:case 5:break;default:throw Error(s(329))}if((n&62914560)===n&&(c=Nl+300-E(),10<c)){if(Da(r,n,_n,!ba),gt(r,0,!0)!==0)break t;ea=n,r.timeoutHandle=Gg(cg.bind(null,r,a,kn,Ol,mf,n,_n,ps,$s,ba,f,"Throttled",-0,0),c);break t}cg(r,a,kn,Ol,mf,n,_n,ps,$s,ba,f,null,-0,0)}}break}while(!0);Ni(t)}function cg(t,n,a,r,c,f,g,T,I,_,ut,pt,nt,rt){if(t.timeoutHandle=-1,pt=n.subtreeFlags,pt&8192||(pt&16785408)===16785408){pt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Hi},eg(n,f,pt);var Vt=(f&62914560)===f?Nl-E():(f&4194048)===f?sg-E():0;if(Vt=tA(pt,Vt),Vt!==null){ea=f,t.cancelPendingCommit=Vt(vg.bind(null,t,n,f,a,r,c,g,T,I,ut,pt,null,nt,rt)),Da(t,f,g,!_);return}}vg(t,n,f,a,r,c,g,T,I)}function gS(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var r=0;r<a.length;r++){var c=a[r],f=c.getSnapshot;c=c.value;try{if(!Kn(f(),c))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function Da(t,n,a,r){n&=~pf,n&=~ps,t.suspendedLanes|=n,t.pingedLanes&=~n,r&&(t.warmLanes|=n),r=t.expirationTimes;for(var c=n;0<c;){var f=31-kt(c),g=1<<f;r[f]=-1,c&=~g}a!==0&&Pr(t,a,n)}function Pl(){return(Oe&6)===0?(xo(0),!1):!0}function Sf(){if(Ae!==null){if(Pe===0)var t=Ae.return;else t=Ae,Xi=ss=null,Ou(t),js=null,$r=0,t=Ae;for(;t!==null;)Hm(t.alternate,t),t=t.return;Ae=null}}function er(t,n){var a=t.timeoutHandle;a!==-1&&(t.timeoutHandle=-1,BS(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),ea=0,Sf(),je=t,Ae=a=ki(t.current,null),Ee=n,Pe=0,Zn=null,ba=!1,_s=Ht(t,n),df=!1,$s=_n=pf=ps=Ra=$e=0,kn=go=null,mf=!1,(n&8)!==0&&(n|=n&32);var r=t.entangledLanes;if(r!==0)for(t=t.entanglements,r&=n;0<r;){var c=31-kt(r),f=1<<c;n|=t[c],r&=~f}return ta=n,nl(),a}function ug(t,n){ue=null,B.H=oo,n===Xs||n===ul?(n=Rp(),Pe=3):n===Mu?(n=Rp(),Pe=4):Pe=n===Ju?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,Zn=n,Ae===null&&($e=1,Tl(t,si(n,t.current)))}function fg(){var t=Qn.current;return t===null?!0:(Ee&4194048)===Ee?ci===null:(Ee&62914560)===Ee||(Ee&536870912)!==0?t===ci:!1}function hg(){var t=B.H;return B.H=oo,t===null?oo:t}function dg(){var t=B.A;return B.A=pS,t}function Bl(){$e=4,ba||(Ee&4194048)!==Ee&&Qn.current!==null||(_s=!0),(Ra&134217727)===0&&(ps&134217727)===0||je===null||Da(je,Ee,_n,!1)}function Af(t,n,a){var r=Oe;Oe|=2;var c=hg(),f=dg();(je!==t||Ee!==n)&&(Ol=null,er(t,n)),n=!1;var g=$e;t:do try{if(Pe!==0&&Ae!==null){var T=Ae,I=Zn;switch(Pe){case 8:Sf(),g=6;break t;case 3:case 2:case 9:case 6:Qn.current===null&&(n=!0);var _=Pe;if(Pe=0,Zn=null,nr(t,T,I,_),a&&_s){g=0;break t}break;default:_=Pe,Pe=0,Zn=null,nr(t,T,I,_)}}vS(),g=$e;break}catch(ut){ug(t,ut)}while(!0);return n&&t.shellSuspendCounter++,Xi=ss=null,Oe=r,B.H=c,B.A=f,Ae===null&&(je=null,Ee=0,nl()),g}function vS(){for(;Ae!==null;)pg(Ae)}function xS(t,n){var a=Oe;Oe|=2;var r=hg(),c=dg();je!==t||Ee!==n?(Ol=null,zl=E()+500,er(t,n)):_s=Ht(t,n);t:do try{if(Pe!==0&&Ae!==null){n=Ae;var f=Zn;e:switch(Pe){case 1:Pe=0,Zn=null,nr(t,n,f,1);break;case 2:case 9:if(Tp(f)){Pe=0,Zn=null,mg(n);break}n=function(){Pe!==2&&Pe!==9||je!==t||(Pe=7),Ni(t)},f.then(n,n);break t;case 3:Pe=7;break t;case 4:Pe=5;break t;case 7:Tp(f)?(Pe=0,Zn=null,mg(n)):(Pe=0,Zn=null,nr(t,n,f,7));break;case 5:var g=null;switch(Ae.tag){case 26:g=Ae.memoizedState;case 5:case 27:var T=Ae;if(g?tv(g):T.stateNode.complete){Pe=0,Zn=null;var I=T.sibling;if(I!==null)Ae=I;else{var _=T.return;_!==null?(Ae=_,Fl(_)):Ae=null}break e}}Pe=0,Zn=null,nr(t,n,f,5);break;case 6:Pe=0,Zn=null,nr(t,n,f,6);break;case 8:Sf(),$e=6;break t;default:throw Error(s(462))}}SS();break}catch(ut){ug(t,ut)}while(!0);return Xi=ss=null,B.H=r,B.A=c,Oe=a,Ae!==null?0:(je=null,Ee=0,nl(),$e)}function SS(){for(;Ae!==null&&!en();)pg(Ae)}function pg(t){var n=Im(t.alternate,t,ta);t.memoizedProps=t.pendingProps,n===null?Fl(t):Ae=n}function mg(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=Nm(a,n,n.pendingProps,n.type,void 0,Ee);break;case 11:n=Nm(a,n,n.pendingProps,n.type.render,n.ref,Ee);break;case 5:Ou(n);default:Hm(a,n),n=Ae=dp(n,ta),n=Im(a,n,ta)}t.memoizedProps=t.pendingProps,n===null?Fl(t):Ae=n}function nr(t,n,a,r){Xi=ss=null,Ou(n),js=null,$r=0;var c=n.return;try{if(oS(t,c,n,a,Ee)){$e=1,Tl(t,si(a,t.current)),Ae=null;return}}catch(f){if(c!==null)throw Ae=c,f;$e=1,Tl(t,si(a,t.current)),Ae=null;return}n.flags&32768?(Ce||r===1?t=!0:_s||(Ee&536870912)!==0?t=!1:(ba=t=!0,(r===2||r===9||r===3||r===6)&&(r=Qn.current,r!==null&&r.tag===13&&(r.flags|=16384))),gg(n,t)):Fl(n)}function Fl(t){var n=t;do{if((n.flags&32768)!==0){gg(n,ba);return}t=n.return;var a=uS(n.alternate,n,ta);if(a!==null){Ae=a;return}if(n=n.sibling,n!==null){Ae=n;return}Ae=n=t}while(n!==null);$e===0&&($e=5)}function gg(t,n){do{var a=fS(t.alternate,t);if(a!==null){a.flags&=32767,Ae=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){Ae=t;return}Ae=t=a}while(t!==null);$e=6,Ae=null}function vg(t,n,a,r,c,f,g,T,I){t.cancelPendingCommit=null;do Il();while(fn!==0);if((Oe&6)!==0)throw Error(s(327));if(n!==null){if(n===t.current)throw Error(s(177));if(f=n.lanes|n.childLanes,f|=ou,mi(t,a,f,g,T,I),t===je&&(Ae=je=null,Ee=0),tr=n,wa=t,ea=a,gf=f,vf=c,rg=r,(n.subtreeFlags&10256)!==0||(n.flags&10256)!==0?(t.callbackNode=null,t.callbackPriority=0,ES(ct,function(){return Mg(),null})):(t.callbackNode=null,t.callbackPriority=0),r=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||r){r=B.T,B.T=null,c=J.p,J.p=2,g=Oe,Oe|=4;try{hS(t,n,a)}finally{Oe=g,J.p=c,B.T=r}}fn=1,xg(),Sg(),Ag()}}function xg(){if(fn===1){fn=0;var t=wa,n=tr,a=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||a){a=B.T,B.T=null;var r=J.p;J.p=2;var c=Oe;Oe|=4;try{_m(n,t);var f=Nf,g=ap(t.containerInfo),T=f.focusedElem,I=f.selectionRange;if(g!==T&&T&&T.ownerDocument&&ip(T.ownerDocument.documentElement,T)){if(I!==null&&nu(T)){var _=I.start,ut=I.end;if(ut===void 0&&(ut=_),"selectionStart"in T)T.selectionStart=_,T.selectionEnd=Math.min(ut,T.value.length);else{var pt=T.ownerDocument||document,nt=pt&&pt.defaultView||window;if(nt.getSelection){var rt=nt.getSelection(),Vt=T.textContent.length,ee=Math.min(I.start,Vt),ke=I.end===void 0?ee:Math.min(I.end,Vt);!rt.extend&&ee>ke&&(g=ke,ke=ee,ee=g);var Y=np(T,ee),H=np(T,ke);if(Y&&H&&(rt.rangeCount!==1||rt.anchorNode!==Y.node||rt.anchorOffset!==Y.offset||rt.focusNode!==H.node||rt.focusOffset!==H.offset)){var Z=pt.createRange();Z.setStart(Y.node,Y.offset),rt.removeAllRanges(),ee>ke?(rt.addRange(Z),rt.extend(H.node,H.offset)):(Z.setEnd(H.node,H.offset),rt.addRange(Z))}}}}for(pt=[],rt=T;rt=rt.parentNode;)rt.nodeType===1&&pt.push({element:rt,left:rt.scrollLeft,top:rt.scrollTop});for(typeof T.focus=="function"&&T.focus(),T=0;T<pt.length;T++){var ht=pt[T];ht.element.scrollLeft=ht.left,ht.element.scrollTop=ht.top}}Jl=!!Lf,Nf=Lf=null}finally{Oe=c,J.p=r,B.T=a}}t.current=n,fn=2}}function Sg(){if(fn===2){fn=0;var t=wa,n=tr,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=B.T,B.T=null;var r=J.p;J.p=2;var c=Oe;Oe|=4;try{Km(t,n.alternate,n)}finally{Oe=c,J.p=r,B.T=a}}fn=3}}function Ag(){if(fn===4||fn===3){fn=0,O();var t=wa,n=tr,a=ea,r=rg;(n.subtreeFlags&10256)!==0||(n.flags&10256)!==0?fn=5:(fn=0,tr=wa=null,yg(t,t.pendingLanes));var c=t.pendingLanes;if(c===0&&(Ca=null),Ds(a),n=n.stateNode,Ut&&typeof Ut.onCommitFiberRoot=="function")try{Ut.onCommitFiberRoot(yt,n,void 0,(n.current.flags&128)===128)}catch{}if(r!==null){n=B.T,c=J.p,J.p=2,B.T=null;try{for(var f=t.onRecoverableError,g=0;g<r.length;g++){var T=r[g];f(T.value,{componentStack:T.stack})}}finally{B.T=n,J.p=c}}(ea&3)!==0&&Il(),Ni(t),c=t.pendingLanes,(a&261930)!==0&&(c&42)!==0?t===xf?vo++:(vo=0,xf=t):vo=0,xo(0)}}function yg(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,Zr(n)))}function Il(){return xg(),Sg(),Ag(),Mg()}function Mg(){if(fn!==5)return!1;var t=wa,n=gf;gf=0;var a=Ds(ea),r=B.T,c=J.p;try{J.p=32>a?32:a,B.T=null,a=vf,vf=null;var f=wa,g=ea;if(fn=0,tr=wa=null,ea=0,(Oe&6)!==0)throw Error(s(331));var T=Oe;if(Oe|=4,ig(f.current),tg(f,f.current,g,a),Oe=T,xo(0,!1),Ut&&typeof Ut.onPostCommitFiberRoot=="function")try{Ut.onPostCommitFiberRoot(yt,f)}catch{}return!0}finally{J.p=c,B.T=r,yg(t,n)}}function Eg(t,n,a){n=si(a,n),n=Qu(t.stateNode,n,2),t=ya(t,n,2),t!==null&&(vn(t,2),Ni(t))}function Be(t,n,a){if(t.tag===3)Eg(t,t,a);else for(;n!==null;){if(n.tag===3){Eg(n,t,a);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(Ca===null||!Ca.has(r))){t=si(a,t),a=Tm(2),r=ya(n,a,2),r!==null&&(bm(a,r,n,t),vn(r,2),Ni(r));break}}n=n.return}}function yf(t,n,a){var r=t.pingCache;if(r===null){r=t.pingCache=new mS;var c=new Set;r.set(n,c)}else c=r.get(n),c===void 0&&(c=new Set,r.set(n,c));c.has(a)||(df=!0,c.add(a),t=AS.bind(null,t,n,a),n.then(t,t))}function AS(t,n,a){var r=t.pingCache;r!==null&&r.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,je===t&&(Ee&a)===a&&($e===4||$e===3&&(Ee&62914560)===Ee&&300>E()-Nl?(Oe&2)===0&&er(t,0):pf|=a,$s===Ee&&($s=0)),Ni(t)}function Tg(t,n){n===0&&(n=Ie()),t=ns(t,n),t!==null&&(vn(t,n),Ni(t))}function yS(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),Tg(t,a)}function MS(t,n){var a=0;switch(t.tag){case 31:case 13:var r=t.stateNode,c=t.memoizedState;c!==null&&(a=c.retryLane);break;case 19:r=t.stateNode;break;case 22:r=t.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(n),Tg(t,a)}function ES(t,n){return jt(t,n)}var Gl=null,ir=null,Mf=!1,Hl=!1,Ef=!1,Ua=0;function Ni(t){t!==ir&&t.next===null&&(ir===null?Gl=ir=t:ir=ir.next=t),Hl=!0,Mf||(Mf=!0,bS())}function xo(t,n){if(!Ef&&Hl){Ef=!0;do for(var a=!1,r=Gl;r!==null;){if(t!==0){var c=r.pendingLanes;if(c===0)var f=0;else{var g=r.suspendedLanes,T=r.pingedLanes;f=(1<<31-kt(42|t)+1)-1,f&=c&~(g&~T),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,wg(r,f))}else f=Ee,f=gt(r,r===je?f:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1),(f&3)===0||Ht(r,f)||(a=!0,wg(r,f));r=r.next}while(a);Ef=!1}}function TS(){bg()}function bg(){Hl=Mf=!1;var t=0;Ua!==0&&PS()&&(t=Ua);for(var n=E(),a=null,r=Gl;r!==null;){var c=r.next,f=Rg(r,n);f===0?(r.next=null,a===null?Gl=c:a.next=c,c===null&&(ir=a)):(a=r,(t!==0||(f&3)!==0)&&(Hl=!0)),r=c}fn!==0&&fn!==5||xo(t),Ua!==0&&(Ua=0)}function Rg(t,n){for(var a=t.suspendedLanes,r=t.pingedLanes,c=t.expirationTimes,f=t.pendingLanes&-62914561;0<f;){var g=31-kt(f),T=1<<g,I=c[g];I===-1?((T&a)===0||(T&r)!==0)&&(c[g]=oe(T,n)):I<=n&&(t.expiredLanes|=T),f&=~T}if(n=je,a=Ee,a=gt(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),r=t.callbackNode,a===0||t===n&&(Pe===2||Pe===9)||t.cancelPendingCommit!==null)return r!==null&&r!==null&&se(r),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||Ht(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(r!==null&&se(r),Ds(a)){case 2:case 8:a=At;break;case 32:a=ct;break;case 268435456:a=Lt;break;default:a=ct}return r=Cg.bind(null,t),a=jt(a,r),t.callbackPriority=n,t.callbackNode=a,n}return r!==null&&r!==null&&se(r),t.callbackPriority=2,t.callbackNode=null,2}function Cg(t,n){if(fn!==0&&fn!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(Il()&&t.callbackNode!==a)return null;var r=Ee;return r=gt(t,t===je?r:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),r===0?null:(lg(t,r,n),Rg(t,E()),t.callbackNode!=null&&t.callbackNode===a?Cg.bind(null,t):null)}function wg(t,n){if(Il())return null;lg(t,n,!0)}function bS(){FS(function(){(Oe&6)!==0?jt(dt,TS):bg()})}function Tf(){if(Ua===0){var t=ks;t===0&&(t=zt,zt<<=1,(zt&261888)===0&&(zt=256)),Ua=t}return Ua}function Dg(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:Yo(""+t)}function Ug(t,n){var a=n.ownerDocument.createElement("input");return a.name=n.name,a.value=n.value,t.id&&a.setAttribute("form",t.id),n.parentNode.insertBefore(a,n),t=new FormData(t),a.parentNode.removeChild(a),t}function RS(t,n,a,r,c){if(n==="submit"&&a&&a.stateNode===c){var f=Dg((c[xn]||null).action),g=r.submitter;g&&(n=(n=g[xn]||null)?Dg(n.formAction):g.getAttribute("formAction"),n!==null&&(f=n,g=null));var T=new _o("action","action",null,r,c);t.push({event:T,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(Ua!==0){var I=g?Ug(c,g):new FormData(c);qu(a,{pending:!0,data:I,method:c.method,action:f},null,I)}}else typeof f=="function"&&(T.preventDefault(),I=g?Ug(c,g):new FormData(c),qu(a,{pending:!0,data:I,method:c.method,action:f},f,I))},currentTarget:c}]})}}for(var bf=0;bf<ru.length;bf++){var Rf=ru[bf],CS=Rf.toLowerCase(),wS=Rf[0].toUpperCase()+Rf.slice(1);xi(CS,"on"+wS)}xi(op,"onAnimationEnd"),xi(lp,"onAnimationIteration"),xi(cp,"onAnimationStart"),xi("dblclick","onDoubleClick"),xi("focusin","onFocus"),xi("focusout","onBlur"),xi(Xx,"onTransitionRun"),xi(jx,"onTransitionStart"),xi(Wx,"onTransitionCancel"),xi(up,"onTransitionEnd"),Ft("onMouseEnter",["mouseout","mouseover"]),Ft("onMouseLeave",["mouseout","mouseover"]),Ft("onPointerEnter",["pointerout","pointerover"]),Ft("onPointerLeave",["pointerout","pointerover"]),It("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),It("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),It("onBeforeInput",["compositionend","keypress","textInput","paste"]),It("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),It("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),It("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var So="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),DS=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(So));function Lg(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var r=t[a],c=r.event;r=r.listeners;t:{var f=void 0;if(n)for(var g=r.length-1;0<=g;g--){var T=r[g],I=T.instance,_=T.currentTarget;if(T=T.listener,I!==f&&c.isPropagationStopped())break t;f=T,c.currentTarget=_;try{f(c)}catch(ut){el(ut)}c.currentTarget=null,f=I}else for(g=0;g<r.length;g++){if(T=r[g],I=T.instance,_=T.currentTarget,T=T.listener,I!==f&&c.isPropagationStopped())break t;f=T,c.currentTarget=_;try{f(c)}catch(ut){el(ut)}c.currentTarget=null,f=I}}}}function ye(t,n){var a=n[Ir];a===void 0&&(a=n[Ir]=new Set);var r=t+"__bubble";a.has(r)||(Ng(n,t,2,!1),a.add(r))}function Cf(t,n,a){var r=0;n&&(r|=4),Ng(a,t,r,n)}var Vl="_reactListening"+Math.random().toString(36).slice(2);function wf(t){if(!t[Vl]){t[Vl]=!0,wt.forEach(function(a){a!=="selectionchange"&&(DS.has(a)||Cf(a,!1,t),Cf(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[Vl]||(n[Vl]=!0,Cf("selectionchange",!1,n))}}function Ng(t,n,a,r){switch(ov(n)){case 2:var c=iA;break;case 8:c=aA;break;default:c=qf}a=c.bind(null,n,a,t),c=void 0,!Kc||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(c=!0),r?c!==void 0?t.addEventListener(n,a,{capture:!0,passive:c}):t.addEventListener(n,a,!0):c!==void 0?t.addEventListener(n,a,{passive:c}):t.addEventListener(n,a,!1)}function Df(t,n,a,r,c){var f=r;if((n&1)===0&&(n&2)===0&&r!==null)t:for(;;){if(r===null)return;var g=r.tag;if(g===3||g===4){var T=r.stateNode.containerInfo;if(T===c)break;if(g===4)for(g=r.return;g!==null;){var I=g.tag;if((I===3||I===4)&&g.stateNode.containerInfo===c)return;g=g.return}for(;T!==null;){if(g=b(T),g===null)return;if(I=g.tag,I===5||I===6||I===26||I===27){r=f=g;continue t}T=T.parentNode}}r=r.return}Fd(function(){var _=f,ut=jc(a),pt=[];t:{var nt=fp.get(t);if(nt!==void 0){var rt=_o,Vt=t;switch(t){case"keypress":if(Jo(a)===0)break t;case"keydown":case"keyup":rt=Mx;break;case"focusin":Vt="focus",rt=Zc;break;case"focusout":Vt="blur",rt=Zc;break;case"beforeblur":case"afterblur":rt=Zc;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":rt=Hd;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":rt=ux;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":rt=bx;break;case op:case lp:case cp:rt=dx;break;case up:rt=Cx;break;case"scroll":case"scrollend":rt=lx;break;case"wheel":rt=Dx;break;case"copy":case"cut":case"paste":rt=mx;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":rt=kd;break;case"toggle":case"beforetoggle":rt=Lx}var ee=(n&4)!==0,ke=!ee&&(t==="scroll"||t==="scrollend"),Y=ee?nt!==null?nt+"Capture":null:nt;ee=[];for(var H=_,Z;H!==null;){var ht=H;if(Z=ht.stateNode,ht=ht.tag,ht!==5&&ht!==26&&ht!==27||Z===null||Y===null||(ht=Hr(H,Y),ht!=null&&ee.push(Ao(H,ht,Z))),ke)break;H=H.return}0<ee.length&&(nt=new rt(nt,Vt,null,a,ut),pt.push({event:nt,listeners:ee}))}}if((n&7)===0){t:{if(nt=t==="mouseover"||t==="pointerover",rt=t==="mouseout"||t==="pointerout",nt&&a!==Xc&&(Vt=a.relatedTarget||a.fromElement)&&(b(Vt)||Vt[Gi]))break t;if((rt||nt)&&(nt=ut.window===ut?ut:(nt=ut.ownerDocument)?nt.defaultView||nt.parentWindow:window,rt?(Vt=a.relatedTarget||a.toElement,rt=_,Vt=Vt?b(Vt):null,Vt!==null&&(ke=u(Vt),ee=Vt.tag,Vt!==ke||ee!==5&&ee!==27&&ee!==6)&&(Vt=null)):(rt=null,Vt=_),rt!==Vt)){if(ee=Hd,ht="onMouseLeave",Y="onMouseEnter",H="mouse",(t==="pointerout"||t==="pointerover")&&(ee=kd,ht="onPointerLeave",Y="onPointerEnter",H="pointer"),ke=rt==null?nt:at(rt),Z=Vt==null?nt:at(Vt),nt=new ee(ht,H+"leave",rt,a,ut),nt.target=ke,nt.relatedTarget=Z,ht=null,b(ut)===_&&(ee=new ee(Y,H+"enter",Vt,a,ut),ee.target=Z,ee.relatedTarget=ke,ht=ee),ke=ht,rt&&Vt)e:{for(ee=US,Y=rt,H=Vt,Z=0,ht=Y;ht;ht=ee(ht))Z++;ht=0;for(var $t=H;$t;$t=ee($t))ht++;for(;0<Z-ht;)Y=ee(Y),Z--;for(;0<ht-Z;)H=ee(H),ht--;for(;Z--;){if(Y===H||H!==null&&Y===H.alternate){ee=Y;break e}Y=ee(Y),H=ee(H)}ee=null}else ee=null;rt!==null&&zg(pt,nt,rt,ee,!1),Vt!==null&&ke!==null&&zg(pt,ke,Vt,ee,!0)}}t:{if(nt=_?at(_):window,rt=nt.nodeName&&nt.nodeName.toLowerCase(),rt==="select"||rt==="input"&&nt.type==="file")var Ue=Jd;else if(Yd(nt))if(Zd)Ue=Vx;else{Ue=Gx;var Xt=Ix}else rt=nt.nodeName,!rt||rt.toLowerCase()!=="input"||nt.type!=="checkbox"&&nt.type!=="radio"?_&&qc(_.elementType)&&(Ue=Jd):Ue=Hx;if(Ue&&(Ue=Ue(t,_))){Qd(pt,Ue,a,ut);break t}Xt&&Xt(t,nt,_),t==="focusout"&&_&&nt.type==="number"&&_.memoizedProps.value!=null&&bn(nt,"number",nt.value)}switch(Xt=_?at(_):window,t){case"focusin":(Yd(Xt)||Xt.contentEditable==="true")&&(Os=Xt,iu=_,Yr=null);break;case"focusout":Yr=iu=Os=null;break;case"mousedown":au=!0;break;case"contextmenu":case"mouseup":case"dragend":au=!1,sp(pt,a,ut);break;case"selectionchange":if(qx)break;case"keydown":case"keyup":sp(pt,a,ut)}var he;if($c)t:{switch(t){case"compositionstart":var Te="onCompositionStart";break t;case"compositionend":Te="onCompositionEnd";break t;case"compositionupdate":Te="onCompositionUpdate";break t}Te=void 0}else zs?Wd(t,a)&&(Te="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(Te="onCompositionStart");Te&&(qd&&a.locale!=="ko"&&(zs||Te!=="onCompositionStart"?Te==="onCompositionEnd"&&zs&&(he=Id()):(pa=ut,Yc="value"in pa?pa.value:pa.textContent,zs=!0)),Xt=kl(_,Te),0<Xt.length&&(Te=new Vd(Te,t,null,a,ut),pt.push({event:Te,listeners:Xt}),he?Te.data=he:(he=Kd(a),he!==null&&(Te.data=he)))),(he=zx?Ox(t,a):Px(t,a))&&(Te=kl(_,"onBeforeInput"),0<Te.length&&(Xt=new Vd("onBeforeInput","beforeinput",null,a,ut),pt.push({event:Xt,listeners:Te}),Xt.data=he)),RS(pt,t,_,a,ut)}Lg(pt,n)})}function Ao(t,n,a){return{instance:t,listener:n,currentTarget:a}}function kl(t,n){for(var a=n+"Capture",r=[];t!==null;){var c=t,f=c.stateNode;if(c=c.tag,c!==5&&c!==26&&c!==27||f===null||(c=Hr(t,a),c!=null&&r.unshift(Ao(t,c,f)),c=Hr(t,n),c!=null&&r.push(Ao(t,c,f))),t.tag===3)return r;t=t.return}return[]}function US(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function zg(t,n,a,r,c){for(var f=n._reactName,g=[];a!==null&&a!==r;){var T=a,I=T.alternate,_=T.stateNode;if(T=T.tag,I!==null&&I===r)break;T!==5&&T!==26&&T!==27||_===null||(I=_,c?(_=Hr(a,f),_!=null&&g.unshift(Ao(a,_,I))):c||(_=Hr(a,f),_!=null&&g.push(Ao(a,_,I)))),a=a.return}g.length!==0&&t.push({event:n,listeners:g})}var LS=/\r\n?/g,NS=/\u0000|\uFFFD/g;function Og(t){return(typeof t=="string"?t:""+t).replace(LS,`
`).replace(NS,"")}function Pg(t,n){return n=Og(n),Og(t)===n}function Ve(t,n,a,r,c,f){switch(a){case"children":typeof r=="string"?n==="body"||n==="textarea"&&r===""||Fn(t,r):(typeof r=="number"||typeof r=="bigint")&&n!=="body"&&Fn(t,""+r);break;case"className":Xe(t,"class",r);break;case"tabIndex":Xe(t,"tabindex",r);break;case"dir":case"role":case"viewBox":case"width":case"height":Xe(t,a,r);break;case"style":Pd(t,r,f);break;case"data":if(n!=="object"){Xe(t,"data",r);break}case"src":case"href":if(r===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(r==null||typeof r=="function"||typeof r=="symbol"||typeof r=="boolean"){t.removeAttribute(a);break}r=Yo(""+r),t.setAttribute(a,r);break;case"action":case"formAction":if(typeof r=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&Ve(t,n,"name",c.name,c,null),Ve(t,n,"formEncType",c.formEncType,c,null),Ve(t,n,"formMethod",c.formMethod,c,null),Ve(t,n,"formTarget",c.formTarget,c,null)):(Ve(t,n,"encType",c.encType,c,null),Ve(t,n,"method",c.method,c,null),Ve(t,n,"target",c.target,c,null)));if(r==null||typeof r=="symbol"||typeof r=="boolean"){t.removeAttribute(a);break}r=Yo(""+r),t.setAttribute(a,r);break;case"onClick":r!=null&&(t.onclick=Hi);break;case"onScroll":r!=null&&ye("scroll",t);break;case"onScrollEnd":r!=null&&ye("scrollend",t);break;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(c.children!=null)throw Error(s(60));t.innerHTML=a}}break;case"multiple":t.multiple=r&&typeof r!="function"&&typeof r!="symbol";break;case"muted":t.muted=r&&typeof r!="function"&&typeof r!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(r==null||typeof r=="function"||typeof r=="boolean"||typeof r=="symbol"){t.removeAttribute("xlink:href");break}a=Yo(""+r),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":r!=null&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,""+r):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":r&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":r===!0?t.setAttribute(a,""):r!==!1&&r!=null&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,r):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":r!=null&&typeof r!="function"&&typeof r!="symbol"&&!isNaN(r)&&1<=r?t.setAttribute(a,r):t.removeAttribute(a);break;case"rowSpan":case"start":r==null||typeof r=="function"||typeof r=="symbol"||isNaN(r)?t.removeAttribute(a):t.setAttribute(a,r);break;case"popover":ye("beforetoggle",t),ye("toggle",t),De(t,"popover",r);break;case"xlinkActuate":Re(t,"http://www.w3.org/1999/xlink","xlink:actuate",r);break;case"xlinkArcrole":Re(t,"http://www.w3.org/1999/xlink","xlink:arcrole",r);break;case"xlinkRole":Re(t,"http://www.w3.org/1999/xlink","xlink:role",r);break;case"xlinkShow":Re(t,"http://www.w3.org/1999/xlink","xlink:show",r);break;case"xlinkTitle":Re(t,"http://www.w3.org/1999/xlink","xlink:title",r);break;case"xlinkType":Re(t,"http://www.w3.org/1999/xlink","xlink:type",r);break;case"xmlBase":Re(t,"http://www.w3.org/XML/1998/namespace","xml:base",r);break;case"xmlLang":Re(t,"http://www.w3.org/XML/1998/namespace","xml:lang",r);break;case"xmlSpace":Re(t,"http://www.w3.org/XML/1998/namespace","xml:space",r);break;case"is":De(t,"is",r);break;case"innerText":case"textContent":break;default:(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")&&(a=rx.get(a)||a,De(t,a,r))}}function Uf(t,n,a,r,c,f){switch(a){case"style":Pd(t,r,f);break;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(c.children!=null)throw Error(s(60));t.innerHTML=a}}break;case"children":typeof r=="string"?Fn(t,r):(typeof r=="number"||typeof r=="bigint")&&Fn(t,""+r);break;case"onScroll":r!=null&&ye("scroll",t);break;case"onScrollEnd":r!=null&&ye("scrollend",t);break;case"onClick":r!=null&&(t.onclick=Hi);break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":break;case"innerText":case"textContent":break;default:if(!Ot.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(c=a.endsWith("Capture"),n=a.slice(2,c?a.length-7:void 0),f=t[xn]||null,f=f!=null?f[a]:null,typeof f=="function"&&t.removeEventListener(n,f,c),typeof r=="function")){typeof f!="function"&&f!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(n,r,c);break t}a in t?t[a]=r:r===!0?t.setAttribute(a,""):De(t,a,r)}}}function En(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":ye("error",t),ye("load",t);var r=!1,c=!1,f;for(f in a)if(a.hasOwnProperty(f)){var g=a[f];if(g!=null)switch(f){case"src":r=!0;break;case"srcSet":c=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:Ve(t,n,f,g,a,null)}}c&&Ve(t,n,"srcSet",a.srcSet,a,null),r&&Ve(t,n,"src",a.src,a,null);return;case"input":ye("invalid",t);var T=f=g=c=null,I=null,_=null;for(r in a)if(a.hasOwnProperty(r)){var ut=a[r];if(ut!=null)switch(r){case"name":c=ut;break;case"type":g=ut;break;case"checked":I=ut;break;case"defaultChecked":_=ut;break;case"value":f=ut;break;case"defaultValue":T=ut;break;case"children":case"dangerouslySetInnerHTML":if(ut!=null)throw Error(s(137,n));break;default:Ve(t,n,r,ut,a,null)}}Ln(t,f,T,I,_,g,c,!1);return;case"select":ye("invalid",t),r=g=f=null;for(c in a)if(a.hasOwnProperty(c)&&(T=a[c],T!=null))switch(c){case"value":f=T;break;case"defaultValue":g=T;break;case"multiple":r=T;default:Ve(t,n,c,T,a,null)}n=f,a=g,t.multiple=!!r,n!=null?Ze(t,!!r,n,!1):a!=null&&Ze(t,!!r,a,!0);return;case"textarea":ye("invalid",t),f=c=r=null;for(g in a)if(a.hasOwnProperty(g)&&(T=a[g],T!=null))switch(g){case"value":r=T;break;case"defaultValue":c=T;break;case"children":f=T;break;case"dangerouslySetInnerHTML":if(T!=null)throw Error(s(91));break;default:Ve(t,n,g,T,a,null)}Us(t,r,c,f);return;case"option":for(I in a)a.hasOwnProperty(I)&&(r=a[I],r!=null)&&(I==="selected"?t.selected=r&&typeof r!="function"&&typeof r!="symbol":Ve(t,n,I,r,a,null));return;case"dialog":ye("beforetoggle",t),ye("toggle",t),ye("cancel",t),ye("close",t);break;case"iframe":case"object":ye("load",t);break;case"video":case"audio":for(r=0;r<So.length;r++)ye(So[r],t);break;case"image":ye("error",t),ye("load",t);break;case"details":ye("toggle",t);break;case"embed":case"source":case"link":ye("error",t),ye("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(_ in a)if(a.hasOwnProperty(_)&&(r=a[_],r!=null))switch(_){case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:Ve(t,n,_,r,a,null)}return;default:if(qc(n)){for(ut in a)a.hasOwnProperty(ut)&&(r=a[ut],r!==void 0&&Uf(t,n,ut,r,a,void 0));return}}for(T in a)a.hasOwnProperty(T)&&(r=a[T],r!=null&&Ve(t,n,T,r,a,null))}function zS(t,n,a,r){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var c=null,f=null,g=null,T=null,I=null,_=null,ut=null;for(rt in a){var pt=a[rt];if(a.hasOwnProperty(rt)&&pt!=null)switch(rt){case"checked":break;case"value":break;case"defaultValue":I=pt;default:r.hasOwnProperty(rt)||Ve(t,n,rt,null,r,pt)}}for(var nt in r){var rt=r[nt];if(pt=a[nt],r.hasOwnProperty(nt)&&(rt!=null||pt!=null))switch(nt){case"type":f=rt;break;case"name":c=rt;break;case"checked":_=rt;break;case"defaultChecked":ut=rt;break;case"value":g=rt;break;case"defaultValue":T=rt;break;case"children":case"dangerouslySetInnerHTML":if(rt!=null)throw Error(s(137,n));break;default:rt!==pt&&Ve(t,n,nt,rt,r,pt)}}Ge(t,g,T,I,_,ut,f,c);return;case"select":rt=g=T=nt=null;for(f in a)if(I=a[f],a.hasOwnProperty(f)&&I!=null)switch(f){case"value":break;case"multiple":rt=I;default:r.hasOwnProperty(f)||Ve(t,n,f,null,r,I)}for(c in r)if(f=r[c],I=a[c],r.hasOwnProperty(c)&&(f!=null||I!=null))switch(c){case"value":nt=f;break;case"defaultValue":T=f;break;case"multiple":g=f;default:f!==I&&Ve(t,n,c,f,r,I)}n=T,a=g,r=rt,nt!=null?Ze(t,!!a,nt,!1):!!r!=!!a&&(n!=null?Ze(t,!!a,n,!0):Ze(t,!!a,a?[]:"",!1));return;case"textarea":rt=nt=null;for(T in a)if(c=a[T],a.hasOwnProperty(T)&&c!=null&&!r.hasOwnProperty(T))switch(T){case"value":break;case"children":break;default:Ve(t,n,T,null,r,c)}for(g in r)if(c=r[g],f=a[g],r.hasOwnProperty(g)&&(c!=null||f!=null))switch(g){case"value":nt=c;break;case"defaultValue":rt=c;break;case"children":break;case"dangerouslySetInnerHTML":if(c!=null)throw Error(s(91));break;default:c!==f&&Ve(t,n,g,c,r,f)}Sn(t,nt,rt);return;case"option":for(var Vt in a)nt=a[Vt],a.hasOwnProperty(Vt)&&nt!=null&&!r.hasOwnProperty(Vt)&&(Vt==="selected"?t.selected=!1:Ve(t,n,Vt,null,r,nt));for(I in r)nt=r[I],rt=a[I],r.hasOwnProperty(I)&&nt!==rt&&(nt!=null||rt!=null)&&(I==="selected"?t.selected=nt&&typeof nt!="function"&&typeof nt!="symbol":Ve(t,n,I,nt,r,rt));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var ee in a)nt=a[ee],a.hasOwnProperty(ee)&&nt!=null&&!r.hasOwnProperty(ee)&&Ve(t,n,ee,null,r,nt);for(_ in r)if(nt=r[_],rt=a[_],r.hasOwnProperty(_)&&nt!==rt&&(nt!=null||rt!=null))switch(_){case"children":case"dangerouslySetInnerHTML":if(nt!=null)throw Error(s(137,n));break;default:Ve(t,n,_,nt,r,rt)}return;default:if(qc(n)){for(var ke in a)nt=a[ke],a.hasOwnProperty(ke)&&nt!==void 0&&!r.hasOwnProperty(ke)&&Uf(t,n,ke,void 0,r,nt);for(ut in r)nt=r[ut],rt=a[ut],!r.hasOwnProperty(ut)||nt===rt||nt===void 0&&rt===void 0||Uf(t,n,ut,nt,r,rt);return}}for(var Y in a)nt=a[Y],a.hasOwnProperty(Y)&&nt!=null&&!r.hasOwnProperty(Y)&&Ve(t,n,Y,null,r,nt);for(pt in r)nt=r[pt],rt=a[pt],!r.hasOwnProperty(pt)||nt===rt||nt==null&&rt==null||Ve(t,n,pt,nt,r,rt)}function Bg(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function OS(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),r=0;r<a.length;r++){var c=a[r],f=c.transferSize,g=c.initiatorType,T=c.duration;if(f&&T&&Bg(g)){for(g=0,T=c.responseEnd,r+=1;r<a.length;r++){var I=a[r],_=I.startTime;if(_>T)break;var ut=I.transferSize,pt=I.initiatorType;ut&&Bg(pt)&&(I=I.responseEnd,g+=ut*(I<T?1:(T-_)/(I-_)))}if(--r,n+=8*(f+g)/(c.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var Lf=null,Nf=null;function ql(t){return t.nodeType===9?t:t.ownerDocument}function Fg(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function Ig(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function zf(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var Of=null;function PS(){var t=window.event;return t&&t.type==="popstate"?t===Of?!1:(Of=t,!0):(Of=null,!1)}var Gg=typeof setTimeout=="function"?setTimeout:void 0,BS=typeof clearTimeout=="function"?clearTimeout:void 0,Hg=typeof Promise=="function"?Promise:void 0,FS=typeof queueMicrotask=="function"?queueMicrotask:typeof Hg<"u"?function(t){return Hg.resolve(null).then(t).catch(IS)}:Gg;function IS(t){setTimeout(function(){throw t})}function La(t){return t==="head"}function Vg(t,n){var a=n,r=0;do{var c=a.nextSibling;if(t.removeChild(a),c&&c.nodeType===8)if(a=c.data,a==="/$"||a==="/&"){if(r===0){t.removeChild(c),or(n);return}r--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")r++;else if(a==="html")yo(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,yo(a);for(var f=a.firstChild;f;){var g=f.nextSibling,T=f.nodeName;f[_a]||T==="SCRIPT"||T==="STYLE"||T==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=g}}else a==="body"&&yo(t.ownerDocument.body);a=c}while(a);or(n)}function kg(t,n){var a=t;t=0;do{var r=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),r&&r.nodeType===8)if(a=r.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=r}while(a)}function Pf(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":Pf(a),Gr(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function GS(t,n,a,r){for(;t.nodeType===1;){var c=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!r&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(r){if(!t[_a])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(f=t.getAttribute("rel"),f==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(f!==c.rel||t.getAttribute("href")!==(c.href==null||c.href===""?null:c.href)||t.getAttribute("crossorigin")!==(c.crossOrigin==null?null:c.crossOrigin)||t.getAttribute("title")!==(c.title==null?null:c.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(f=t.getAttribute("src"),(f!==(c.src==null?null:c.src)||t.getAttribute("type")!==(c.type==null?null:c.type)||t.getAttribute("crossorigin")!==(c.crossOrigin==null?null:c.crossOrigin))&&f&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var f=c.name==null?null:""+c.name;if(c.type==="hidden"&&t.getAttribute("name")===f)return t}else return t;if(t=ui(t.nextSibling),t===null)break}return null}function HS(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=ui(t.nextSibling),t===null))return null;return t}function qg(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=ui(t.nextSibling),t===null))return null;return t}function Bf(t){return t.data==="$?"||t.data==="$~"}function Ff(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function VS(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var r=function(){n(),a.removeEventListener("DOMContentLoaded",r)};a.addEventListener("DOMContentLoaded",r),t._reactRetry=r}}function ui(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var If=null;function Xg(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return ui(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function jg(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function Wg(t,n,a){switch(n=ql(a),t){case"html":if(t=n.documentElement,!t)throw Error(s(452));return t;case"head":if(t=n.head,!t)throw Error(s(453));return t;case"body":if(t=n.body,!t)throw Error(s(454));return t;default:throw Error(s(451))}}function yo(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);Gr(t)}var fi=new Map,Kg=new Set;function Xl(t){return typeof t.getRootNode=="function"?t.getRootNode():t.nodeType===9?t:t.ownerDocument}var na=J.d;J.d={f:kS,r:qS,D:XS,C:jS,L:WS,m:KS,X:QS,S:YS,M:JS};function kS(){var t=na.f(),n=Pl();return t||n}function qS(t){var n=K(t);n!==null&&n.tag===5&&n.type==="form"?um(n):na.r(t)}var ar=typeof document>"u"?null:document;function Yg(t,n,a){var r=ar;if(r&&typeof n=="string"&&n){var c=pn(n);c='link[rel="'+t+'"][href="'+c+'"]',typeof a=="string"&&(c+='[crossorigin="'+a+'"]'),Kg.has(c)||(Kg.add(c),t={rel:t,crossOrigin:a,href:n},r.querySelector(c)===null&&(n=r.createElement("link"),En(n,"link",t),q(n),r.head.appendChild(n)))}}function XS(t){na.D(t),Yg("dns-prefetch",t,null)}function jS(t,n){na.C(t,n),Yg("preconnect",t,n)}function WS(t,n,a){na.L(t,n,a);var r=ar;if(r&&t&&n){var c='link[rel="preload"][as="'+pn(n)+'"]';n==="image"&&a&&a.imageSrcSet?(c+='[imagesrcset="'+pn(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(c+='[imagesizes="'+pn(a.imageSizes)+'"]')):c+='[href="'+pn(t)+'"]';var f=c;switch(n){case"style":f=sr(t);break;case"script":f=rr(t)}fi.has(f)||(t=S({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),fi.set(f,t),r.querySelector(c)!==null||n==="style"&&r.querySelector(Mo(f))||n==="script"&&r.querySelector(Eo(f))||(n=r.createElement("link"),En(n,"link",t),q(n),r.head.appendChild(n)))}}function KS(t,n){na.m(t,n);var a=ar;if(a&&t){var r=n&&typeof n.as=="string"?n.as:"script",c='link[rel="modulepreload"][as="'+pn(r)+'"][href="'+pn(t)+'"]',f=c;switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=rr(t)}if(!fi.has(f)&&(t=S({rel:"modulepreload",href:t},n),fi.set(f,t),a.querySelector(c)===null)){switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(Eo(f)))return}r=a.createElement("link"),En(r,"link",t),q(r),a.head.appendChild(r)}}}function YS(t,n,a){na.S(t,n,a);var r=ar;if(r&&t){var c=st(r).hoistableStyles,f=sr(t);n=n||"default";var g=c.get(f);if(!g){var T={loading:0,preload:null};if(g=r.querySelector(Mo(f)))T.loading=5;else{t=S({rel:"stylesheet",href:t,"data-precedence":n},a),(a=fi.get(f))&&Gf(t,a);var I=g=r.createElement("link");q(I),En(I,"link",t),I._p=new Promise(function(_,ut){I.onload=_,I.onerror=ut}),I.addEventListener("load",function(){T.loading|=1}),I.addEventListener("error",function(){T.loading|=2}),T.loading|=4,jl(g,n,r)}g={type:"stylesheet",instance:g,count:1,state:T},c.set(f,g)}}}function QS(t,n){na.X(t,n);var a=ar;if(a&&t){var r=st(a).hoistableScripts,c=rr(t),f=r.get(c);f||(f=a.querySelector(Eo(c)),f||(t=S({src:t,async:!0},n),(n=fi.get(c))&&Hf(t,n),f=a.createElement("script"),q(f),En(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(c,f))}}function JS(t,n){na.M(t,n);var a=ar;if(a&&t){var r=st(a).hoistableScripts,c=rr(t),f=r.get(c);f||(f=a.querySelector(Eo(c)),f||(t=S({src:t,async:!0,type:"module"},n),(n=fi.get(c))&&Hf(t,n),f=a.createElement("script"),q(f),En(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(c,f))}}function Qg(t,n,a,r){var c=(c=Ct.current)?Xl(c):null;if(!c)throw Error(s(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(n=sr(a.href),a=st(c).hoistableStyles,r=a.get(n),r||(r={type:"style",instance:null,count:0,state:null},a.set(n,r)),r):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=sr(a.href);var f=st(c).hoistableStyles,g=f.get(t);if(g||(c=c.ownerDocument||c,g={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(t,g),(f=c.querySelector(Mo(t)))&&!f._p&&(g.instance=f,g.state.loading=5),fi.has(t)||(a={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},fi.set(t,a),f||ZS(c,t,a,g.state))),n&&r===null)throw Error(s(528,""));return g}if(n&&r!==null)throw Error(s(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(n=rr(a),a=st(c).hoistableScripts,r=a.get(n),r||(r={type:"script",instance:null,count:0,state:null},a.set(n,r)),r):{type:"void",instance:null,count:0,state:null};default:throw Error(s(444,t))}}function sr(t){return'href="'+pn(t)+'"'}function Mo(t){return'link[rel="stylesheet"]['+t+"]"}function Jg(t){return S({},t,{"data-precedence":t.precedence,precedence:null})}function ZS(t,n,a,r){t.querySelector('link[rel="preload"][as="style"]['+n+"]")?r.loading=1:(n=t.createElement("link"),r.preload=n,n.addEventListener("load",function(){return r.loading|=1}),n.addEventListener("error",function(){return r.loading|=2}),En(n,"link",a),q(n),t.head.appendChild(n))}function rr(t){return'[src="'+pn(t)+'"]'}function Eo(t){return"script[async]"+t}function Zg(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var r=t.querySelector('style[data-href~="'+pn(a.href)+'"]');if(r)return n.instance=r,q(r),r;var c=S({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return r=(t.ownerDocument||t).createElement("style"),q(r),En(r,"style",c),jl(r,a.precedence,t),n.instance=r;case"stylesheet":c=sr(a.href);var f=t.querySelector(Mo(c));if(f)return n.state.loading|=4,n.instance=f,q(f),f;r=Jg(a),(c=fi.get(c))&&Gf(r,c),f=(t.ownerDocument||t).createElement("link"),q(f);var g=f;return g._p=new Promise(function(T,I){g.onload=T,g.onerror=I}),En(f,"link",r),n.state.loading|=4,jl(f,a.precedence,t),n.instance=f;case"script":return f=rr(a.src),(c=t.querySelector(Eo(f)))?(n.instance=c,q(c),c):(r=a,(c=fi.get(f))&&(r=S({},a),Hf(r,c)),t=t.ownerDocument||t,c=t.createElement("script"),q(c),En(c,"link",r),t.head.appendChild(c),n.instance=c);case"void":return null;default:throw Error(s(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(r=n.instance,n.state.loading|=4,jl(r,a.precedence,t));return n.instance}function jl(t,n,a){for(var r=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),c=r.length?r[r.length-1]:null,f=c,g=0;g<r.length;g++){var T=r[g];if(T.dataset.precedence===n)f=T;else if(f!==c)break}f?f.parentNode.insertBefore(t,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function Gf(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function Hf(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var Wl=null;function _g(t,n,a){if(Wl===null){var r=new Map,c=Wl=new Map;c.set(a,r)}else c=Wl,r=c.get(a),r||(r=new Map,c.set(a,r));if(r.has(t))return r;for(r.set(t,null),a=a.getElementsByTagName(t),c=0;c<a.length;c++){var f=a[c];if(!(f[_a]||f[Je]||t==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var g=f.getAttribute(n)||"";g=t+g;var T=r.get(g);T?T.push(f):r.set(g,[f])}}return r}function $g(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function _S(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;return n.rel==="stylesheet"?(t=n.disabled,typeof n.precedence=="string"&&t==null):!0;case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function tv(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function $S(t,n,a,r){if(a.type==="stylesheet"&&(typeof r.media!="string"||matchMedia(r.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var c=sr(r.href),f=n.querySelector(Mo(c));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=Kl.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=f,q(f);return}f=n.ownerDocument||n,r=Jg(r),(c=fi.get(c))&&Gf(r,c),f=f.createElement("link"),q(f);var g=f;g._p=new Promise(function(T,I){g.onload=T,g.onerror=I}),En(f,"link",r),a.instance=f}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=Kl.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var Vf=0;function tA(t,n){return t.stylesheets&&t.count===0&&Ql(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var r=setTimeout(function(){if(t.stylesheets&&Ql(t,t.stylesheets),t.unsuspend){var f=t.unsuspend;t.unsuspend=null,f()}},6e4+n);0<t.imgBytes&&Vf===0&&(Vf=62500*OS());var c=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&Ql(t,t.stylesheets),t.unsuspend)){var f=t.unsuspend;t.unsuspend=null,f()}},(t.imgBytes>Vf?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(r),clearTimeout(c)}}:null}function Kl(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)Ql(this,this.stylesheets);else if(this.unsuspend){var t=this.unsuspend;this.unsuspend=null,t()}}}var Yl=null;function Ql(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,Yl=new Map,n.forEach(eA,t),Yl=null,Kl.call(t))}function eA(t,n){if(!(n.state.loading&4)){var a=Yl.get(t);if(a)var r=a.get(null);else{a=new Map,Yl.set(t,a);for(var c=t.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<c.length;f++){var g=c[f];(g.nodeName==="LINK"||g.getAttribute("media")!=="not all")&&(a.set(g.dataset.precedence,g),r=g)}r&&a.set(null,r)}c=n.instance,g=c.getAttribute("data-precedence"),f=a.get(g)||r,f===r&&a.set(null,c),a.set(g,c),this.count++,r=Kl.bind(this),c.addEventListener("load",r),c.addEventListener("error",r),f?f.parentNode.insertBefore(c,f.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(c,t.firstChild)),n.state.loading|=4}}var To={$$typeof:P,Provider:null,Consumer:null,_currentValue:W,_currentValue2:W,_threadCount:0};function nA(t,n,a,r,c,f,g,T,I){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=we(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=we(0),this.hiddenUpdates=we(null),this.identifierPrefix=r,this.onUncaughtError=c,this.onCaughtError=f,this.onRecoverableError=g,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=I,this.incompleteTransitions=new Map}function ev(t,n,a,r,c,f,g,T,I,_,ut,pt){return t=new nA(t,n,a,g,I,_,ut,pt,T),n=1,f===!0&&(n|=24),f=Yn(3,null,null,n),t.current=f,f.stateNode=t,n=Su(),n.refCount++,t.pooledCache=n,n.refCount++,f.memoizedState={element:r,isDehydrated:a,cache:n},Eu(f),t}function nv(t){return t?(t=Fs,t):Fs}function iv(t,n,a,r,c,f){c=nv(c),r.context===null?r.context=c:r.pendingContext=c,r=Aa(n),r.payload={element:a},f=f===void 0?null:f,f!==null&&(r.callback=f),a=ya(t,r,n),a!==null&&(qn(a,t,n),eo(a,t,n))}function av(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function kf(t,n){av(t,n),(t=t.alternate)&&av(t,n)}function sv(t){if(t.tag===13||t.tag===31){var n=ns(t,67108864);n!==null&&qn(n,t,67108864),kf(t,67108864)}}function rv(t){if(t.tag===13||t.tag===31){var n=$n();n=Ja(n);var a=ns(t,n);a!==null&&qn(a,t,n),kf(t,n)}}var Jl=!0;function iA(t,n,a,r){var c=B.T;B.T=null;var f=J.p;try{J.p=2,qf(t,n,a,r)}finally{J.p=f,B.T=c}}function aA(t,n,a,r){var c=B.T;B.T=null;var f=J.p;try{J.p=8,qf(t,n,a,r)}finally{J.p=f,B.T=c}}function qf(t,n,a,r){if(Jl){var c=Xf(r);if(c===null)Df(t,n,r,Zl,a),lv(t,r);else if(rA(c,t,n,a,r))r.stopPropagation();else if(lv(t,r),n&4&&-1<sA.indexOf(t)){for(;c!==null;){var f=K(c);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var g=Rt(f.pendingLanes);if(g!==0){var T=f;for(T.pendingLanes|=2,T.entangledLanes|=2;g;){var I=1<<31-kt(g);T.entanglements[1]|=I,g&=~I}Ni(f),(Oe&6)===0&&(zl=E()+500,xo(0))}}break;case 31:case 13:T=ns(f,2),T!==null&&qn(T,f,2),Pl(),kf(f,2)}if(f=Xf(r),f===null&&Df(t,n,r,Zl,a),f===c)break;c=f}c!==null&&r.stopPropagation()}else Df(t,n,r,null,a)}}function Xf(t){return t=jc(t),jf(t)}var Zl=null;function jf(t){if(Zl=null,t=b(t),t!==null){var n=u(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=h(n),t!==null)return t;t=null}else if(a===31){if(t=d(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return Zl=t,null}function ov(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(et()){case dt:return 2;case At:return 8;case ct:case Wt:return 32;case Lt:return 268435456;default:return 32}default:return 32}}var Wf=!1,Na=null,za=null,Oa=null,bo=new Map,Ro=new Map,Pa=[],sA="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function lv(t,n){switch(t){case"focusin":case"focusout":Na=null;break;case"dragenter":case"dragleave":za=null;break;case"mouseover":case"mouseout":Oa=null;break;case"pointerover":case"pointerout":bo.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":Ro.delete(n.pointerId)}}function Co(t,n,a,r,c,f){return t===null||t.nativeEvent!==f?(t={blockedOn:n,domEventName:a,eventSystemFlags:r,nativeEvent:f,targetContainers:[c]},n!==null&&(n=K(n),n!==null&&sv(n)),t):(t.eventSystemFlags|=r,n=t.targetContainers,c!==null&&n.indexOf(c)===-1&&n.push(c),t)}function rA(t,n,a,r,c){switch(n){case"focusin":return Na=Co(Na,t,n,a,r,c),!0;case"dragenter":return za=Co(za,t,n,a,r,c),!0;case"mouseover":return Oa=Co(Oa,t,n,a,r,c),!0;case"pointerover":var f=c.pointerId;return bo.set(f,Co(bo.get(f)||null,t,n,a,r,c)),!0;case"gotpointercapture":return f=c.pointerId,Ro.set(f,Co(Ro.get(f)||null,t,n,a,r,c)),!0}return!1}function cv(t){var n=b(t.target);if(n!==null){var a=u(n);if(a!==null){if(n=a.tag,n===13){if(n=h(a),n!==null){t.blockedOn=n,Za(t.priority,function(){rv(a)});return}}else if(n===31){if(n=d(a),n!==null){t.blockedOn=n,Za(t.priority,function(){rv(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function _l(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=Xf(t.nativeEvent);if(a===null){a=t.nativeEvent;var r=new a.constructor(a.type,a);Xc=r,a.target.dispatchEvent(r),Xc=null}else return n=K(a),n!==null&&sv(n),t.blockedOn=a,!1;n.shift()}return!0}function uv(t,n,a){_l(t)&&a.delete(n)}function oA(){Wf=!1,Na!==null&&_l(Na)&&(Na=null),za!==null&&_l(za)&&(za=null),Oa!==null&&_l(Oa)&&(Oa=null),bo.forEach(uv),Ro.forEach(uv)}function $l(t,n){t.blockedOn===n&&(t.blockedOn=null,Wf||(Wf=!0,o.unstable_scheduleCallback(o.unstable_NormalPriority,oA)))}var tc=null;function fv(t){tc!==t&&(tc=t,o.unstable_scheduleCallback(o.unstable_NormalPriority,function(){tc===t&&(tc=null);for(var n=0;n<t.length;n+=3){var a=t[n],r=t[n+1],c=t[n+2];if(typeof r!="function"){if(jf(r||a)===null)continue;break}var f=K(a);f!==null&&(t.splice(n,3),n-=3,qu(f,{pending:!0,data:c,method:a.method,action:r},r,c))}}))}function or(t){function n(I){return $l(I,t)}Na!==null&&$l(Na,t),za!==null&&$l(za,t),Oa!==null&&$l(Oa,t),bo.forEach(n),Ro.forEach(n);for(var a=0;a<Pa.length;a++){var r=Pa[a];r.blockedOn===t&&(r.blockedOn=null)}for(;0<Pa.length&&(a=Pa[0],a.blockedOn===null);)cv(a),a.blockedOn===null&&Pa.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(r=0;r<a.length;r+=3){var c=a[r],f=a[r+1],g=c[xn]||null;if(typeof f=="function")g||fv(a);else if(g){var T=null;if(f&&f.hasAttribute("formAction")){if(c=f,g=f[xn]||null)T=g.formAction;else if(jf(c)!==null)continue}else T=g.action;typeof T=="function"?a[r+1]=T:(a.splice(r,3),r-=3),fv(a)}}}function hv(){function t(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(g){return c=g})},focusReset:"manual",scroll:"manual"})}function n(){c!==null&&(c(),c=null),r||setTimeout(a,20)}function a(){if(!r&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var r=!1,c=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){r=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),c!==null&&(c(),c=null)}}}function Kf(t){this._internalRoot=t}ec.prototype.render=Kf.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(s(409));var a=n.current,r=$n();iv(a,r,t,n,null,null)},ec.prototype.unmount=Kf.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;iv(t.current,2,null,t,null,null),Pl(),n[Gi]=null}};function ec(t){this._internalRoot=t}ec.prototype.unstable_scheduleHydration=function(t){if(t){var n=Fr();t={blockedOn:null,target:t,priority:n};for(var a=0;a<Pa.length&&n!==0&&n<Pa[a].priority;a++);Pa.splice(a,0,t),a===0&&cv(t)}};var dv=e.version;if(dv!=="19.2.8")throw Error(s(527,dv,"19.2.8"));J.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(s(188)):(t=Object.keys(t).join(","),Error(s(268,t)));return t=m(n),t=t!==null?v(t):null,t=t===null?null:t.stateNode,t};var lA={bundleType:0,version:"19.2.8",rendererPackageName:"react-dom",currentDispatcherRef:B,reconcilerVersion:"19.2.8"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var nc=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!nc.isDisabled&&nc.supportsFiber)try{yt=nc.inject(lA),Ut=nc}catch{}}return Do.createRoot=function(t,n){if(!l(t))throw Error(s(299));var a=!1,r="",c=Am,f=ym,g=Mm;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onUncaughtError!==void 0&&(c=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(g=n.onRecoverableError)),n=ev(t,1,!1,null,null,a,r,null,c,f,g,hv),t[Gi]=n.current,wf(t),new Kf(n)},Do.hydrateRoot=function(t,n,a){if(!l(t))throw Error(s(299));var r=!1,c="",f=Am,g=ym,T=Mm,I=null;return a!=null&&(a.unstable_strictMode===!0&&(r=!0),a.identifierPrefix!==void 0&&(c=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(g=a.onCaughtError),a.onRecoverableError!==void 0&&(T=a.onRecoverableError),a.formState!==void 0&&(I=a.formState)),n=ev(t,1,!0,n,a??null,r,c,I,f,g,T,hv),n.context=nv(null),a=n.current,r=$n(),r=Ja(r),c=Aa(r),c.callback=null,ya(a,c,r),a=r,n.current.lanes=a,vn(n,a),Ni(n),t[Gi]=n.current,wf(t),new ec(n)},Do.version="19.2.8",Do}var Ev;function xA(){if(Ev)return Jf.exports;Ev=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),Jf.exports=vA(),Jf.exports}var SA=xA();
const Xn = (idx, bg, ink, title, meta) => {
  const palettes = [
    ['#141312', '#2B2623', '#D93829'],
    ['#0D1F17', '#18382A', '#1E8F4E'],
    ['#1C1912', '#2E281B', '#E5B822'],
    ['#211611', '#38241C', '#D6B99A'],
    ['#0F172A', '#1E293B', '#3B82F6'],
    ['#092024', '#113A40', '#18B7C6'],
    ['#21170B', '#382713', '#F59E0B'],
    ['#0F172A', '#1E293B', '#94A3B8']
  ];
  const [c0, c1, acc] = palettes[idx % palettes.length];
  const num = String(idx + 1).padStart(2, '0');
  const cx = 512 + ((idx % 3) - 1) * 90;
  const cy = 320 + ((idx % 2) === 0 ? -20 : 25);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="640" viewBox="0 0 1024 640">
    <defs>
      <linearGradient id="g${idx}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c0}"/>
        <stop offset="100%" stop-color="${c1}"/>
      </linearGradient>
      <radialGradient id="r${idx}" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="${acc}" stop-opacity="0.48"/>
        <stop offset="60%" stop-color="${acc}" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1024" height="640" fill="url(#g${idx})"/>
    <circle cx="${cx}" cy="${cy}" r="360" fill="url(#r${idx})"/>
    <g stroke="rgba(255,255,255,0.09)" stroke-width="1" fill="none">
      <line x1="0" y1="160" x2="1024" y2="160"/>
      <line x1="0" y1="320" x2="1024" y2="320"/>
      <line x1="0" y1="480" x2="1024" y2="480"/>
      <line x1="256" y1="0" x2="256" y2="640"/>
      <line x1="512" y1="0" x2="512" y2="640"/>
      <line x1="768" y1="0" x2="768" y2="640"/>
      <circle cx="${cx}" cy="${cy}" r="140"/>
      <circle cx="${cx}" cy="${cy}" r="230" stroke-dasharray="6 10"/>
    </g>
    <rect x="72" y="72" width="880" height="496" rx="18" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <rect x="112" y="128" width="${340 + (idx % 3) * 70}" height="18" rx="9" fill="rgba(255,255,255,0.16)"/>
    <rect x="112" y="164" width="${210 + (idx % 2) * 90}" height="12" rx="6" fill="rgba(255,255,255,0.09)"/>
    <rect x="112" y="236" width="460" height="250" rx="14" fill="rgba(0,0,0,0.28)" stroke="${acc}" stroke-opacity="0.45" stroke-width="1.5"/>
    <rect x="608" y="236" width="304" height="115" rx="14" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <rect x="608" y="371" width="304" height="115" rx="14" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <circle cx="152" cy="524" r="6" fill="${acc}"/>
    <text x="172" y="530" font-family="Manrope, system-ui, sans-serif" font-size="18" letter-spacing="3" fill="rgba(255,255,255,0.65)">ARCHITECTURE SLOT ${num} — ${meta.toUpperCase()}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
};
const Tv="Marcionilio",
OA="Creative Developer & Design Engineer",
bv="contato@marcionilio.dev",
PA="Arquitetura de interfaces interativas, sistemas de design e experiências WebGL com precisão tipográfica e movimento calculado.",
BA=[["LinkedIn","https://linkedin.com"],["GitHub","https://github.com"],["Instagram","https://instagram.com"]],
ni=[
  {brand:"Project 01",title:"Interactive Web Architecture",line:"Interactive\narchitecture",year:"2026",role:"Design System, WebGL",channels:"Next.js · Three.js · GSAP",text:"Arquitetura modular de interfaces com física cinética determinística, shaders customizados e transições fluidas a 60 FPS contínuos.",stats:[["60 FPS","kinetic budget"],["100","Lighthouse score"]],color:"#D93829",ink:"#FFF4E8",layout:"band",img:Xn(0,"#D93829","#FFF4E8","Interactive Web Architecture","Next.js · Three.js")},
  {brand:"Project 02",title:"Spatial Commerce Platform",line:"Spatial\ncommerce",year:"2026",role:"Frontend Architecture, Motion",channels:"React · WebGL · Lenis",text:"Experiência espacial de produto com câmera responsiva, controle tátil de profundidade e carregamento assíncrono sem bloqueio de thread.",stats:[["0.8s","LCP render"],["8","modular views"]],color:"#1E8F4E",ink:"#F2FFF3",layout:"side",img:Xn(1,"#1E8F4E","#F2FFF3","Spatial Commerce Platform","React · WebGL"),fy:.4},
  {brand:"Project 03",title:"Editorial Monograph System",line:"Editorial\nmonograph",year:"2025",role:"Art Direction, Typography",channels:"Astro · Tailwind · GSAP",text:"Sistema tipográfico fluido ancorado em escala proporcional de viewport, leitura horizontal contínua e zero deslocamento de layout.",stats:[["0.00","CLS layout shift"],["4","fluid breakpoints"]],color:"#E5B822",ink:"#141414",layout:"full",img:Xn(2,"#E5B822","#141414","Editorial Monograph System","Astro · GSAP"),fy:.3},
  {brand:"Project 04",title:"Kinetic Brand Showcase",line:"Kinetic\nshowcase",year:"2025",role:"Creative Development",channels:"WebGL · GLSL · Custom Ease",text:"Vitrine digital com deformação cilíndrica em malha de vértices, iluminação Fresnel calculada em tempo real e resposta imediata ao ponteiro.",stats:[["40 seg","vertex mesh"],["100%","deterministic"]],color:"#5A3524",ink:"#F8E9D6",layout:"band",img:Xn(3,"#5A3524","#F8E9D6","Kinetic Brand Showcase","WebGL · GLSL")},
  {brand:"Project 05",title:"Real-Time Data Canvas",line:"Real-time\ncanvas",year:"2025",role:"UI Engineering, Shaders",channels:"TypeScript · Canvas · SQLite",text:"Painel de alta densidade com composição procedural em Canvas 2D, indexação local e orçamento estrito de 16ms por quadro.",stats:[["16ms","frame budget"],["0","runtime errors"]],color:"#2563EB",ink:"#FFFFFF",layout:"side",img:Xn(4,"#2563EB","#FFFFFF","Real-Time Data Canvas","TypeScript · Canvas"),fy:.35},
  {brand:"Project 06",title:"Parametric Design Studio",line:"Parametric\nstudio",year:"2024",role:"Design Tokens, Tooling",channels:"Node.js · AST · CSS Houdini",text:"Pipeline de tokens semânticos compilado deterministicamente via árvore sintática, com integridade verificada por hash SHA-256.",stats:[["38","token axes"],["100%","verified build"]],color:"#18B7C6",ink:"#05262B",layout:"full",img:Xn(5,"#18B7C6","#05262B","Parametric Design Studio","Node.js · AST"),fy:.32},
  {brand:"Project 07",title:"Immersive Product Launch",line:"Immersive\nlaunch",year:"2024",role:"3D Pipeline, Interaction",channels:"GLTF · Draco · R3F",text:"Cena interativa de apresentação com compressão geométrica, orçamento enxuto de VRAM e curvas de amortecimento sob medida.",stats:[["4.2MB","VRAM budget"],["60Hz","spring physics"]],color:"#D97706",ink:"#FFF6EC",layout:"band",img:Xn(6,"#D97706","#FFF6EC","Immersive Product Launch","GLTF · R3F")},
  {brand:"Project 08",title:"Autonomous Workflow UI",line:"Autonomous\nworkflow",year:"2024",role:"System Design, GenUI",channels:"React 18 · FSM · Playwright",text:"Interface orientada por máquinas de estado finitas com gates independentes de verificação visual e acessibilidade por teclado.",stats:[["4-Tier","E2E verified"],["100%","type-safe"]],color:"#334155",ink:"#F8FAFC",layout:"side",img:Xn(7,"#334155","#F8FAFC","Autonomous Workflow UI","React 18 · FSM"),fy:.4}
],
jn=1024,zn=640,FA='"Instrument Serif", Georgia, serif',FB='"Manrope", system-ui, sans-serif';
function yd(o,e,i,s="normal",f=FA){o.font=`${s==="normal"?"":s+" "}400 ${i}px ${f}`}
function ic(o,e,i,s,l,u){o.beginPath(),o.roundRect(e,i,s,l,u)}
function th(o,e,i,s,l,u,h=.5,d="#222"){if(o.fillStyle=d,o.fillRect(i,s,l,u),!e||!e.naturalWidth)return;const p=Math.max(l/e.naturalWidth,u/e.naturalHeight),m=e.naturalWidth*p,v=e.naturalHeight*p;o.drawImage(e,i+(l-m)/2,s+(u-v)*h,m,v)}
function eh(o,e,i,s,l,u="normal",f=FA){let h=s;for(;h>12&&(yd(o,i,h,u,f),!e.every(d=>o.measureText(d).width<=l));h-=2);return h}
function nh(o,e,i,s,l,u,h="right"){yd(o,400,l,"normal",FB),o.letterSpacing=`${-l*.015}px`,o.textAlign=h,o.textBaseline="middle",o.fillStyle=u;const d=o.measureText(e.brand).width,p=l*.34,m=h==="right"?i-d:i;o.fillText(e.brand,h==="right"?i:i+p*2+l*.22,s),o.beginPath();const v=h==="right"?m-p-l*.22:i+p;o.arc(v,s,p,0,Math.PI*2),o.fill(),o.fillStyle=e.color,o.beginPath(),o.arc(v,s,p*.42,0,Math.PI*2),o.fill(),o.letterSpacing="0px"}
function Rv(o,e,i=document.createElement("canvas")){i.width=jn,i.height=zn;const s=i.getContext("2d");s.clearRect(0,0,jn,zn),s.fillStyle=o.color,s.fillRect(0,0,jn,zn);const l=o.line.split(`
`),u=30;if(o.layout==="band"){s.save(),ic(s,u,168,jn-u*2,zn-168-u,20),s.clip(),th(s,e,u,168,jn-u*2,zn-168-u,o.fy),s.restore();const d=eh(s,l,400,64,620,"normal",FA);s.fillStyle=o.ink,s.textAlign="left",s.textBaseline="alphabetic",s.letterSpacing=`${-d*.02}px`;const p=d*.92,m=168/2-p*l.length/2+d*.78;l.forEach((v,S)=>s.fillText(v,u+12,m+S*p)),s.letterSpacing="0px",nh(s,o,jn-u-10,64,34,o.ink)}else if(o.layout==="side"){s.save(),ic(s,250,u,jn-250-u,zn-u*2,20),s.clip(),th(s,e,250,u,jn-250-u,zn-u*2,o.fy),s.restore(),s.save(),s.translate(u+8,zn-u-4),s.rotate(-Math.PI/2);const d=l,p=eh(s,d,400,104,zn-u*2-96,"normal",FA);s.fillStyle=o.ink,s.textAlign="left",s.textBaseline="top",s.letterSpacing=`${-p*.015}px`;const m=p*.9;d.forEach((v,S)=>s.fillText(v,0,S*m)),s.restore(),s.letterSpacing="0px",nh(s,o,jn-u-26,u+44,30,"#fff")}else{s.save(),ic(s,18,18,jn-36,zn-36,22),s.clip(),th(s,e,18,18,jn-36,zn-36,o.fy);const d=s.createLinearGradient(0,zn*.38,0,zn);d.addColorStop(0,"rgba(0,0,0,0)"),d.addColorStop(1,"rgba(0,0,0,0.62)"),s.fillStyle=d,s.fillRect(0,0,jn,zn),s.restore();const p=eh(s,l,400,82,640,"normal",FA);s.fillStyle="#fff",s.textAlign="left",s.textBaseline="alphabetic",s.letterSpacing=`${-p*.02}px`;const m=p*.92;l.forEach((S,A)=>s.fillText(S,58,zn-62-(l.length-1-A)*m)),s.letterSpacing="0px",yd(s,400,28,"normal",FB);const v=s.measureText(o.brand).width+70;s.fillStyle=o.color,ic(s,jn-18-v-22,40,v,54,27),s.fill(),nh(s,o,jn-18-44,67,28,o.ink)}return i}const Md="178",IA=0,Cv=1,GA=2,w0=1,HA=2,la=3,Ya=0,Wn=1,Oi=2,Xa=0,br=1,wv=2,Dv=3,Uv=4,VA=5,Es=100,kA=101,qA=102,XA=103,jA=104,WA=200,KA=201,YA=202,QA=203,Nh=204,zh=205,JA=206,ZA=207,_A=208,$A=209,ty=210,ey=211,ny=212,iy=213,ay=214,Oh=0,Ph=1,Bh=2,wr=3,Fh=4,Ih=5,Gh=6,Hh=7,D0=0,sy=1,ry=2,ja=0,oy=1,ly=2,cy=3,uy=4,fy=5,hy=6,dy=7,U0=300,Dr=301,Ur=302,Vh=303,kh=304,Fc=306,qh=1e3,bs=1001,Xh=1002,Ci=1003,py=1004,ac=1005,Pi=1006,ih=1007,qa=1008,da=1009,L0=1010,N0=1011,Io=1012,Ed=1013,Rs=1014,ua=1015,qo=1016,Td=1017,bd=1018,Go=1020,z0=35902,O0=1021,P0=1022,bi=1023,Ho=1026,Vo=1027,B0=1028,Rd=1029,F0=1030,Cd=1031,wd=1033,Cc=33776,wc=33777,Dc=33778,Uc=33779,jh=35840,Wh=35841,Kh=35842,Yh=35843,Qh=36196,Jh=37492,Zh=37496,_h=37808,$h=37809,td=37810,ed=37811,nd=37812,id=37813,ad=37814,sd=37815,rd=37816,od=37817,ld=37818,cd=37819,ud=37820,fd=37821,Lc=36492,hd=36494,dd=36495,I0=36283,pd=36284,md=36285,gd=36286,my=3200,gy=3201,vy=0,xy=1,ca="",di="srgb",Cs="srgb-linear",zc="linear",qe="srgb",lr=7680,Lv=519,Sy=512,Ay=513,yy=514,G0=515,My=516,Ey=517,Ty=518,by=519,Nv=35044,zv="300 es",fa=2e3,Oc=2001;class Nr{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[e]===void 0&&(s[e]=[]),s[e].indexOf(i)===-1&&s[e].push(i)}hasEventListener(e,i){const s=this._listeners;return s===void 0?!1:s[e]!==void 0&&s[e].indexOf(i)!==-1}removeEventListener(e,i){const s=this._listeners;if(s===void 0)return;const l=s[e];if(l!==void 0){const u=l.indexOf(i);u!==-1&&l.splice(u,1)}}dispatchEvent(e){const i=this._listeners;if(i===void 0)return;const s=i[e.type];if(s!==void 0){e.target=this;const l=s.slice(0);for(let u=0,h=l.length;u<h;u++)l[u].call(this,e);e.target=null}}}const Cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ov=1234567;const Bo=Math.PI/180,ko=180/Math.PI;function zr(){const o=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(Cn[o&255]+Cn[o>>8&255]+Cn[o>>16&255]+Cn[o>>24&255]+"-"+Cn[e&255]+Cn[e>>8&255]+"-"+Cn[e>>16&15|64]+Cn[e>>24&255]+"-"+Cn[i&63|128]+Cn[i>>8&255]+"-"+Cn[i>>16&255]+Cn[i>>24&255]+Cn[s&255]+Cn[s>>8&255]+Cn[s>>16&255]+Cn[s>>24&255]).toLowerCase()}function be(o,e,i){return Math.max(e,Math.min(i,o))}function Dd(o,e){return(o%e+e)%e}function Ry(o,e,i,s,l){return s+(o-e)*(l-s)/(i-e)}function Cy(o,e,i){return o!==e?(i-o)/(e-o):0}function Fo(o,e,i){return(1-i)*o+i*e}function wy(o,e,i,s){return Fo(o,e,1-Math.exp(-i*s))}function Dy(o,e=1){return e-Math.abs(Dd(o,e*2)-e)}function Uy(o,e,i){return o<=e?0:o>=i?1:(o=(o-e)/(i-e),o*o*(3-2*o))}function Ly(o,e,i){return o<=e?0:o>=i?1:(o=(o-e)/(i-e),o*o*o*(o*(o*6-15)+10))}function Ny(o,e){return o+Math.floor(Math.random()*(e-o+1))}function zy(o,e){return o+Math.random()*(e-o)}function Oy(o){return o*(.5-Math.random())}function Py(o){o!==void 0&&(Ov=o);let e=Ov+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function By(o){return o*Bo}function Fy(o){return o*ko}function Iy(o){return(o&o-1)===0&&o!==0}function Gy(o){return Math.pow(2,Math.ceil(Math.log(o)/Math.LN2))}function Hy(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function Vy(o,e,i,s,l){const u=Math.cos,h=Math.sin,d=u(i/2),p=h(i/2),m=u((e+s)/2),v=h((e+s)/2),S=u((e-s)/2),A=h((e-s)/2),M=u((s-e)/2),R=h((s-e)/2);switch(l){case"XYX":o.set(d*v,p*S,p*A,d*m);break;case"YZY":o.set(p*A,d*v,p*S,d*m);break;case"ZXZ":o.set(p*S,p*A,d*v,d*m);break;case"XZX":o.set(d*v,p*R,p*M,d*m);break;case"YXY":o.set(p*M,d*v,p*R,d*m);break;case"ZYZ":o.set(p*R,p*M,d*v,d*m);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+l)}}function Mr(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function On(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}const ky={DEG2RAD:Bo,RAD2DEG:ko,generateUUID:zr,clamp:be,euclideanModulo:Dd,mapLinear:Ry,inverseLerp:Cy,lerp:Fo,damp:wy,pingpong:Dy,smoothstep:Uy,smootherstep:Ly,randInt:Ny,randFloat:zy,randFloatSpread:Oy,seededRandom:Py,degToRad:By,radToDeg:Fy,isPowerOfTwo:Iy,ceilPowerOfTwo:Gy,floorPowerOfTwo:Hy,setQuaternionFromProperEuler:Vy,normalize:On,denormalize:Mr};class xe{constructor(e=0,i=0){xe.prototype.isVector2=!0,this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,s=this.y,l=e.elements;return this.x=l[0]*i+l[3]*s+l[6],this.y=l[1]*i+l[4]*s+l[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=be(this.x,e.x,i.x),this.y=be(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=be(this.x,e,i),this.y=be(this.y,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(be(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(be(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y;return i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const s=Math.cos(i),l=Math.sin(i),u=this.x-e.x,h=this.y-e.y;return this.x=u*s-h*l+e.x,this.y=u*l+h*s+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Wa{constructor(e=0,i=0,s=0,l=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=s,this._w=l}static slerpFlat(e,i,s,l,u,h,d){let p=s[l+0],m=s[l+1],v=s[l+2],S=s[l+3];const A=u[h+0],M=u[h+1],R=u[h+2],D=u[h+3];if(d===0){e[i+0]=p,e[i+1]=m,e[i+2]=v,e[i+3]=S;return}if(d===1){e[i+0]=A,e[i+1]=M,e[i+2]=R,e[i+3]=D;return}if(S!==D||p!==A||m!==M||v!==R){let y=1-d;const x=p*A+m*M+v*R+S*D,G=x>=0?1:-1,P=1-x*x;if(P>Number.EPSILON){const j=Math.sqrt(P),N=Math.atan2(j,x*G);y=Math.sin(y*N)/j,d=Math.sin(d*N)/j}const L=d*G;if(p=p*y+A*L,m=m*y+M*L,v=v*y+R*L,S=S*y+D*L,y===1-d){const j=1/Math.sqrt(p*p+m*m+v*v+S*S);p*=j,m*=j,v*=j,S*=j}}e[i]=p,e[i+1]=m,e[i+2]=v,e[i+3]=S}static multiplyQuaternionsFlat(e,i,s,l,u,h){const d=s[l],p=s[l+1],m=s[l+2],v=s[l+3],S=u[h],A=u[h+1],M=u[h+2],R=u[h+3];return e[i]=d*R+v*S+p*M-m*A,e[i+1]=p*R+v*A+m*S-d*M,e[i+2]=m*R+v*M+d*A-p*S,e[i+3]=v*R-d*S-p*A-m*M,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,s,l){return this._x=e,this._y=i,this._z=s,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){const s=e._x,l=e._y,u=e._z,h=e._order,d=Math.cos,p=Math.sin,m=d(s/2),v=d(l/2),S=d(u/2),A=p(s/2),M=p(l/2),R=p(u/2);switch(h){case"XYZ":this._x=A*v*S+m*M*R,this._y=m*M*S-A*v*R,this._z=m*v*R+A*M*S,this._w=m*v*S-A*M*R;break;case"YXZ":this._x=A*v*S+m*M*R,this._y=m*M*S-A*v*R,this._z=m*v*R-A*M*S,this._w=m*v*S+A*M*R;break;case"ZXY":this._x=A*v*S-m*M*R,this._y=m*M*S+A*v*R,this._z=m*v*R+A*M*S,this._w=m*v*S-A*M*R;break;case"ZYX":this._x=A*v*S-m*M*R,this._y=m*M*S+A*v*R,this._z=m*v*R-A*M*S,this._w=m*v*S+A*M*R;break;case"YZX":this._x=A*v*S+m*M*R,this._y=m*M*S+A*v*R,this._z=m*v*R-A*M*S,this._w=m*v*S-A*M*R;break;case"XZY":this._x=A*v*S-m*M*R,this._y=m*M*S-A*v*R,this._z=m*v*R+A*M*S,this._w=m*v*S+A*M*R;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const s=i/2,l=Math.sin(s);return this._x=e.x*l,this._y=e.y*l,this._z=e.z*l,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,s=i[0],l=i[4],u=i[8],h=i[1],d=i[5],p=i[9],m=i[2],v=i[6],S=i[10],A=s+d+S;if(A>0){const M=.5/Math.sqrt(A+1);this._w=.25/M,this._x=(v-p)*M,this._y=(u-m)*M,this._z=(h-l)*M}else if(s>d&&s>S){const M=2*Math.sqrt(1+s-d-S);this._w=(v-p)/M,this._x=.25*M,this._y=(l+h)/M,this._z=(u+m)/M}else if(d>S){const M=2*Math.sqrt(1+d-s-S);this._w=(u-m)/M,this._x=(l+h)/M,this._y=.25*M,this._z=(p+v)/M}else{const M=2*Math.sqrt(1+S-s-d);this._w=(h-l)/M,this._x=(u+m)/M,this._y=(p+v)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let s=e.dot(i)+1;return s<1e-8?(s=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=s):(this._x=0,this._y=-e.z,this._z=e.y,this._w=s)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=s),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(be(this.dot(e),-1,1)))}rotateTowards(e,i){const s=this.angleTo(e);if(s===0)return this;const l=Math.min(1,i/s);return this.slerp(e,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const s=e._x,l=e._y,u=e._z,h=e._w,d=i._x,p=i._y,m=i._z,v=i._w;return this._x=s*v+h*d+l*m-u*p,this._y=l*v+h*p+u*d-s*m,this._z=u*v+h*m+s*p-l*d,this._w=h*v-s*d-l*p-u*m,this._onChangeCallback(),this}slerp(e,i){if(i===0)return this;if(i===1)return this.copy(e);const s=this._x,l=this._y,u=this._z,h=this._w;let d=h*e._w+s*e._x+l*e._y+u*e._z;if(d<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,d=-d):this.copy(e),d>=1)return this._w=h,this._x=s,this._y=l,this._z=u,this;const p=1-d*d;if(p<=Number.EPSILON){const M=1-i;return this._w=M*h+i*this._w,this._x=M*s+i*this._x,this._y=M*l+i*this._y,this._z=M*u+i*this._z,this.normalize(),this}const m=Math.sqrt(p),v=Math.atan2(m,d),S=Math.sin((1-i)*v)/m,A=Math.sin(i*v)/m;return this._w=h*S+this._w*A,this._x=s*S+this._x*A,this._y=l*S+this._y*A,this._z=u*S+this._z*A,this._onChangeCallback(),this}slerpQuaternions(e,i,s){return this.copy(e).slerp(i,s)}random(){const e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),l=Math.sqrt(1-s),u=Math.sqrt(s);return this.set(l*Math.sin(e),l*Math.cos(e),u*Math.sin(i),u*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class it{constructor(e=0,i=0,s=0){it.prototype.isVector3=!0,this.x=e,this.y=i,this.z=s}set(e,i,s){return s===void 0&&(s=this.z),this.x=e,this.y=i,this.z=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(Pv.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(Pv.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,s=this.y,l=this.z,u=e.elements;return this.x=u[0]*i+u[3]*s+u[6]*l,this.y=u[1]*i+u[4]*s+u[7]*l,this.z=u[2]*i+u[5]*s+u[8]*l,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,u=e.elements,h=1/(u[3]*i+u[7]*s+u[11]*l+u[15]);return this.x=(u[0]*i+u[4]*s+u[8]*l+u[12])*h,this.y=(u[1]*i+u[5]*s+u[9]*l+u[13])*h,this.z=(u[2]*i+u[6]*s+u[10]*l+u[14])*h,this}applyQuaternion(e){const i=this.x,s=this.y,l=this.z,u=e.x,h=e.y,d=e.z,p=e.w,m=2*(h*l-d*s),v=2*(d*i-u*l),S=2*(u*s-h*i);return this.x=i+p*m+h*S-d*v,this.y=s+p*v+d*m-u*S,this.z=l+p*S+u*v-h*m,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,s=this.y,l=this.z,u=e.elements;return this.x=u[0]*i+u[4]*s+u[8]*l,this.y=u[1]*i+u[5]*s+u[9]*l,this.z=u[2]*i+u[6]*s+u[10]*l,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=be(this.x,e.x,i.x),this.y=be(this.y,e.y,i.y),this.z=be(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=be(this.x,e,i),this.y=be(this.y,e,i),this.z=be(this.z,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(be(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const s=e.x,l=e.y,u=e.z,h=i.x,d=i.y,p=i.z;return this.x=l*p-u*d,this.y=u*h-s*p,this.z=s*d-l*h,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const s=e.dot(this)/i;return this.copy(e).multiplyScalar(s)}projectOnPlane(e){return ah.copy(this).projectOnVector(e),this.sub(ah)}reflect(e){return this.sub(ah.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(be(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y,l=this.z-e.z;return i*i+s*s+l*l}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,s){const l=Math.sin(i)*e;return this.x=l*Math.sin(s),this.y=Math.cos(i)*e,this.z=l*Math.cos(s),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,s){return this.x=e*Math.sin(i),this.y=s,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),s=this.setFromMatrixColumn(e,1).length(),l=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=s,this.z=l,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(e),this.y=i,this.z=s*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ah=new it,Pv=new Wa;class de{constructor(e,i,s,l,u,h,d,p,m){de.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,s,l,u,h,d,p,m)}set(e,i,s,l,u,h,d,p,m){const v=this.elements;return v[0]=e,v[1]=l,v[2]=d,v[3]=i,v[4]=u,v[5]=p,v[6]=s,v[7]=h,v[8]=m,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(e,i,s){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,u=this.elements,h=s[0],d=s[3],p=s[6],m=s[1],v=s[4],S=s[7],A=s[2],M=s[5],R=s[8],D=l[0],y=l[3],x=l[6],G=l[1],P=l[4],L=l[7],j=l[2],N=l[5],F=l[8];return u[0]=h*D+d*G+p*j,u[3]=h*y+d*P+p*N,u[6]=h*x+d*L+p*F,u[1]=m*D+v*G+S*j,u[4]=m*y+v*P+S*N,u[7]=m*x+v*L+S*F,u[2]=A*D+M*G+R*j,u[5]=A*y+M*P+R*N,u[8]=A*x+M*L+R*F,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[1],l=e[2],u=e[3],h=e[4],d=e[5],p=e[6],m=e[7],v=e[8];return i*h*v-i*d*m-s*u*v+s*d*p+l*u*m-l*h*p}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],u=e[3],h=e[4],d=e[5],p=e[6],m=e[7],v=e[8],S=v*h-d*m,A=d*p-v*u,M=m*u-h*p,R=i*S+s*A+l*M;if(R===0)return this.set(0,0,0,0,0,0,0,0,0);const D=1/R;return e[0]=S*D,e[1]=(l*m-v*s)*D,e[2]=(d*s-l*h)*D,e[3]=A*D,e[4]=(v*i-l*p)*D,e[5]=(l*u-d*i)*D,e[6]=M*D,e[7]=(s*p-m*i)*D,e[8]=(h*i-s*u)*D,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,s,l,u,h,d){const p=Math.cos(u),m=Math.sin(u);return this.set(s*p,s*m,-s*(p*h+m*d)+h+e,-l*m,l*p,-l*(-m*h+p*d)+d+i,0,0,1),this}scale(e,i){return this.premultiply(sh.makeScale(e,i)),this}rotate(e){return this.premultiply(sh.makeRotation(-e)),this}translate(e,i){return this.premultiply(sh.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<9;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<9;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const sh=new de;function H0(o){for(let e=o.length-1;e>=0;--e)if(o[e]>=65535)return!0;return!1}function Pc(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function qy(){const o=Pc("canvas");return o.style.display="block",o}const Bv={};function Rr(o){o in Bv||(Bv[o]=!0,console.warn(o))}function Xy(o,e,i){return new Promise(function(s,l){function u(){switch(o.clientWaitSync(e,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:l();break;case o.TIMEOUT_EXPIRED:setTimeout(u,i);break;default:s()}}setTimeout(u,i)})}function jy(o){const e=o.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Wy(o){const e=o.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Fv=new de().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Iv=new de().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ky(){const o={enabled:!0,workingColorSpace:Cs,spaces:{},convert:function(l,u,h){return this.enabled===!1||u===h||!u||!h||(this.spaces[u].transfer===qe&&(l.r=ha(l.r),l.g=ha(l.g),l.b=ha(l.b)),this.spaces[u].primaries!==this.spaces[h].primaries&&(l.applyMatrix3(this.spaces[u].toXYZ),l.applyMatrix3(this.spaces[h].fromXYZ)),this.spaces[h].transfer===qe&&(l.r=Cr(l.r),l.g=Cr(l.g),l.b=Cr(l.b))),l},workingToColorSpace:function(l,u){return this.convert(l,this.workingColorSpace,u)},colorSpaceToWorking:function(l,u){return this.convert(l,u,this.workingColorSpace)},getPrimaries:function(l){return this.spaces[l].primaries},getTransfer:function(l){return l===ca?zc:this.spaces[l].transfer},getLuminanceCoefficients:function(l,u=this.workingColorSpace){return l.fromArray(this.spaces[u].luminanceCoefficients)},define:function(l){Object.assign(this.spaces,l)},_getMatrix:function(l,u,h){return l.copy(this.spaces[u].toXYZ).multiply(this.spaces[h].fromXYZ)},_getDrawingBufferColorSpace:function(l){return this.spaces[l].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(l=this.workingColorSpace){return this.spaces[l].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(l,u){return Rr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),o.workingToColorSpace(l,u)},toWorkingColorSpace:function(l,u){return Rr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),o.colorSpaceToWorking(l,u)}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],s=[.3127,.329];return o.define({[Cs]:{primaries:e,whitePoint:s,transfer:zc,toXYZ:Fv,fromXYZ:Iv,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:di},outputColorSpaceConfig:{drawingBufferColorSpace:di}},[di]:{primaries:e,whitePoint:s,transfer:qe,toXYZ:Fv,fromXYZ:Iv,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:di}}}),o}const Ne=Ky();function ha(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function Cr(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}let cr;class Yy{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let s;if(e instanceof HTMLCanvasElement)s=e;else{cr===void 0&&(cr=Pc("canvas")),cr.width=e.width,cr.height=e.height;const l=cr.getContext("2d");e instanceof ImageData?l.putImageData(e,0,0):l.drawImage(e,0,0,e.width,e.height),s=cr}return s.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=Pc("canvas");i.width=e.width,i.height=e.height;const s=i.getContext("2d");s.drawImage(e,0,0,e.width,e.height);const l=s.getImageData(0,0,e.width,e.height),u=l.data;for(let h=0;h<u.length;h++)u[h]=ha(u[h]/255)*255;return s.putImageData(l,0,0),i}else if(e.data){const i=e.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(ha(i[s]/255)*255):i[s]=ha(i[s]);return{data:i,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Qy=0;class Ud{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Qy++}),this.uuid=zr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const i=this.data;return i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight):i!==null?e.set(i.width,i.height,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const s={uuid:this.uuid,url:""},l=this.data;if(l!==null){let u;if(Array.isArray(l)){u=[];for(let h=0,d=l.length;h<d;h++)l[h].isDataTexture?u.push(rh(l[h].image)):u.push(rh(l[h]))}else u=rh(l);s.url=u}return i||(e.images[this.uuid]=s),s}}function rh(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?Yy.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Jy=0;const oh=new it;class Bn extends Nr{constructor(e=Bn.DEFAULT_IMAGE,i=Bn.DEFAULT_MAPPING,s=bs,l=bs,u=Pi,h=qa,d=bi,p=da,m=Bn.DEFAULT_ANISOTROPY,v=ca){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Jy++}),this.uuid=zr(),this.name="",this.source=new Ud(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=l,this.magFilter=u,this.minFilter=h,this.anisotropy=m,this.format=d,this.internalFormat=null,this.type=p,this.offset=new xe(0,0),this.repeat=new xe(1,1),this.center=new xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new de,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=v,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(oh).x}get height(){return this.source.getSize(oh).y}get depth(){return this.source.getSize(oh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const i in e){const s=e[i];if(s===void 0){console.warn(`THREE.Texture.setValues(): parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){console.warn(`THREE.Texture.setValues(): property '${i}' does not exist.`);continue}l&&s&&l.isVector2&&s.isVector2||l&&s&&l.isVector3&&s.isVector3||l&&s&&l.isMatrix3&&s.isMatrix3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(e.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==U0)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case qh:e.x=e.x-Math.floor(e.x);break;case bs:e.x=e.x<0?0:1;break;case Xh:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case qh:e.y=e.y-Math.floor(e.y);break;case bs:e.y=e.y<0?0:1;break;case Xh:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Bn.DEFAULT_IMAGE=null;Bn.DEFAULT_MAPPING=U0;Bn.DEFAULT_ANISOTROPY=1;class sn{constructor(e=0,i=0,s=0,l=1){sn.prototype.isVector4=!0,this.x=e,this.y=i,this.z=s,this.w=l}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,s,l){return this.x=e,this.y=i,this.z=s,this.w=l,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,u=this.w,h=e.elements;return this.x=h[0]*i+h[4]*s+h[8]*l+h[12]*u,this.y=h[1]*i+h[5]*s+h[9]*l+h[13]*u,this.z=h[2]*i+h[6]*s+h[10]*l+h[14]*u,this.w=h[3]*i+h[7]*s+h[11]*l+h[15]*u,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,s,l,u;const p=e.elements,m=p[0],v=p[4],S=p[8],A=p[1],M=p[5],R=p[9],D=p[2],y=p[6],x=p[10];if(Math.abs(v-A)<.01&&Math.abs(S-D)<.01&&Math.abs(R-y)<.01){if(Math.abs(v+A)<.1&&Math.abs(S+D)<.1&&Math.abs(R+y)<.1&&Math.abs(m+M+x-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const P=(m+1)/2,L=(M+1)/2,j=(x+1)/2,N=(v+A)/4,F=(S+D)/4,X=(R+y)/4;return P>L&&P>j?P<.01?(s=0,l=.707106781,u=.707106781):(s=Math.sqrt(P),l=N/s,u=F/s):L>j?L<.01?(s=.707106781,l=0,u=.707106781):(l=Math.sqrt(L),s=N/l,u=X/l):j<.01?(s=.707106781,l=.707106781,u=0):(u=Math.sqrt(j),s=F/u,l=X/u),this.set(s,l,u,i),this}let G=Math.sqrt((y-R)*(y-R)+(S-D)*(S-D)+(A-v)*(A-v));return Math.abs(G)<.001&&(G=1),this.x=(y-R)/G,this.y=(S-D)/G,this.z=(A-v)/G,this.w=Math.acos((m+M+x-1)/2),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=be(this.x,e.x,i.x),this.y=be(this.y,e.y,i.y),this.z=be(this.z,e.z,i.z),this.w=be(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=be(this.x,e,i),this.y=be(this.y,e,i),this.z=be(this.z,e,i),this.w=be(this.w,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(be(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this.w=e.w+(i.w-e.w)*s,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Zy extends Nr{constructor(e=1,i=1,s={}){super(),s=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Pi,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},s),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=s.depth,this.scissor=new sn(0,0,e,i),this.scissorTest=!1,this.viewport=new sn(0,0,e,i);const l={width:e,height:i,depth:s.depth},u=new Bn(l);this.textures=[];const h=s.count;for(let d=0;d<h;d++)this.textures[d]=u.clone(),this.textures[d].isRenderTargetTexture=!0,this.textures[d].renderTarget=this;this._setTextureOptions(s),this.depthBuffer=s.depthBuffer,this.stencilBuffer=s.stencilBuffer,this.resolveDepthBuffer=s.resolveDepthBuffer,this.resolveStencilBuffer=s.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=s.depthTexture,this.samples=s.samples,this.multiview=s.multiview}_setTextureOptions(e={}){const i={minFilter:Pi,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(i.mapping=e.mapping),e.wrapS!==void 0&&(i.wrapS=e.wrapS),e.wrapT!==void 0&&(i.wrapT=e.wrapT),e.wrapR!==void 0&&(i.wrapR=e.wrapR),e.magFilter!==void 0&&(i.magFilter=e.magFilter),e.minFilter!==void 0&&(i.minFilter=e.minFilter),e.format!==void 0&&(i.format=e.format),e.type!==void 0&&(i.type=e.type),e.anisotropy!==void 0&&(i.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(i.colorSpace=e.colorSpace),e.flipY!==void 0&&(i.flipY=e.flipY),e.generateMipmaps!==void 0&&(i.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(i.internalFormat=e.internalFormat);for(let s=0;s<this.textures.length;s++)this.textures[s].setValues(i)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,i,s=1){if(this.width!==e||this.height!==i||this.depth!==s){this.width=e,this.height=i,this.depth=s;for(let l=0,u=this.textures.length;l<u;l++)this.textures[l].image.width=e,this.textures[l].image.height=i,this.textures[l].image.depth=s,this.textures[l].isArrayTexture=this.textures[l].image.depth>1;this.dispose()}this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,s=e.textures.length;i<s;i++){this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const l=Object.assign({},e.textures[i].image);this.textures[i].source=new Ud(l)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ws extends Zy{constructor(e=1,i=1,s={}){super(e,i,s),this.isWebGLRenderTarget=!0}}class V0 extends Bn{constructor(e=null,i=1,s=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=Ci,this.minFilter=Ci,this.wrapR=bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class _y extends Bn{constructor(e=null,i=1,s=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=Ci,this.minFilter=Ci,this.wrapR=bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Xo{constructor(e=new it(1/0,1/0,1/0),i=new it(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i+=3)this.expandByPoint(yi.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,s=e.count;i<s;i++)this.expandByPoint(yi.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const s=yi.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(s),this.max.copy(e).add(s),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){e.updateWorldMatrix(!1,!1);const s=e.geometry;if(s!==void 0){const u=s.getAttribute("position");if(i===!0&&u!==void 0&&e.isInstancedMesh!==!0)for(let h=0,d=u.count;h<d;h++)e.isMesh===!0?e.getVertexPosition(h,yi):yi.fromBufferAttribute(u,h),yi.applyMatrix4(e.matrixWorld),this.expandByPoint(yi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),sc.copy(e.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),sc.copy(s.boundingBox)),sc.applyMatrix4(e.matrixWorld),this.union(sc)}const l=e.children;for(let u=0,h=l.length;u<h;u++)this.expandByObject(l[u],i);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,yi),yi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,s;return e.normal.x>0?(i=e.normal.x*this.min.x,s=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,s=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,s+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,s+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,s+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,s+=e.normal.z*this.min.z),i<=-e.constant&&s>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Uo),rc.subVectors(this.max,Uo),ur.subVectors(e.a,Uo),fr.subVectors(e.b,Uo),hr.subVectors(e.c,Uo),Fa.subVectors(fr,ur),Ia.subVectors(hr,fr),ms.subVectors(ur,hr);let i=[0,-Fa.z,Fa.y,0,-Ia.z,Ia.y,0,-ms.z,ms.y,Fa.z,0,-Fa.x,Ia.z,0,-Ia.x,ms.z,0,-ms.x,-Fa.y,Fa.x,0,-Ia.y,Ia.x,0,-ms.y,ms.x,0];return!lh(i,ur,fr,hr,rc)||(i=[1,0,0,0,1,0,0,0,1],!lh(i,ur,fr,hr,rc))?!1:(oc.crossVectors(Fa,Ia),i=[oc.x,oc.y,oc.z],lh(i,ur,fr,hr,rc))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,yi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(yi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ia[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ia[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ia[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ia[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ia[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ia[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ia[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ia[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ia),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const ia=[new it,new it,new it,new it,new it,new it,new it,new it],yi=new it,sc=new Xo,ur=new it,fr=new it,hr=new it,Fa=new it,Ia=new it,ms=new it,Uo=new it,rc=new it,oc=new it,gs=new it;function lh(o,e,i,s,l){for(let u=0,h=o.length-3;u<=h;u+=3){gs.fromArray(o,u);const d=l.x*Math.abs(gs.x)+l.y*Math.abs(gs.y)+l.z*Math.abs(gs.z),p=e.dot(gs),m=i.dot(gs),v=s.dot(gs);if(Math.max(-Math.max(p,m,v),Math.min(p,m,v))>d)return!1}return!0}const $y=new Xo,Lo=new it,ch=new it;class Ld{constructor(e=new it,i=-1){this.isSphere=!0,this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const s=this.center;i!==void 0?s.copy(i):$y.setFromPoints(e).getCenter(s);let l=0;for(let u=0,h=e.length;u<h;u++)l=Math.max(l,s.distanceToSquared(e[u]));return this.radius=Math.sqrt(l),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const s=this.center.distanceToSquared(e);return i.copy(e),s>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Lo.subVectors(e,this.center);const i=Lo.lengthSq();if(i>this.radius*this.radius){const s=Math.sqrt(i),l=(s-this.radius)*.5;this.center.addScaledVector(Lo,l/s),this.radius+=l}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ch.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Lo.copy(e.center).add(ch)),this.expandByPoint(Lo.copy(e.center).sub(ch))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const aa=new it,uh=new it,lc=new it,Ga=new it,fh=new it,cc=new it,hh=new it;class k0{constructor(e=new it,i=new it(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,aa)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const s=i.dot(this.direction);return s<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,s)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=aa.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(aa.copy(this.origin).addScaledVector(this.direction,i),aa.distanceToSquared(e))}distanceSqToSegment(e,i,s,l){uh.copy(e).add(i).multiplyScalar(.5),lc.copy(i).sub(e).normalize(),Ga.copy(this.origin).sub(uh);const u=e.distanceTo(i)*.5,h=-this.direction.dot(lc),d=Ga.dot(this.direction),p=-Ga.dot(lc),m=Ga.lengthSq(),v=Math.abs(1-h*h);let S,A,M,R;if(v>0)if(S=h*p-d,A=h*d-p,R=u*v,S>=0)if(A>=-R)if(A<=R){const D=1/v;S*=D,A*=D,M=S*(S+h*A+2*d)+A*(h*S+A+2*p)+m}else A=u,S=Math.max(0,-(h*A+d)),M=-S*S+A*(A+2*p)+m;else A=-u,S=Math.max(0,-(h*A+d)),M=-S*S+A*(A+2*p)+m;else A<=-R?(S=Math.max(0,-(-h*u+d)),A=S>0?-u:Math.min(Math.max(-u,-p),u),M=-S*S+A*(A+2*p)+m):A<=R?(S=0,A=Math.min(Math.max(-u,-p),u),M=A*(A+2*p)+m):(S=Math.max(0,-(h*u+d)),A=S>0?u:Math.min(Math.max(-u,-p),u),M=-S*S+A*(A+2*p)+m);else A=h>0?-u:u,S=Math.max(0,-(h*A+d)),M=-S*S+A*(A+2*p)+m;return s&&s.copy(this.origin).addScaledVector(this.direction,S),l&&l.copy(uh).addScaledVector(lc,A),M}intersectSphere(e,i){aa.subVectors(e.center,this.origin);const s=aa.dot(this.direction),l=aa.dot(aa)-s*s,u=e.radius*e.radius;if(l>u)return null;const h=Math.sqrt(u-l),d=s-h,p=s+h;return p<0?null:d<0?this.at(p,i):this.at(d,i)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const s=-(this.origin.dot(e.normal)+e.constant)/i;return s>=0?s:null}intersectPlane(e,i){const s=this.distanceToPlane(e);return s===null?null:this.at(s,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let s,l,u,h,d,p;const m=1/this.direction.x,v=1/this.direction.y,S=1/this.direction.z,A=this.origin;return m>=0?(s=(e.min.x-A.x)*m,l=(e.max.x-A.x)*m):(s=(e.max.x-A.x)*m,l=(e.min.x-A.x)*m),v>=0?(u=(e.min.y-A.y)*v,h=(e.max.y-A.y)*v):(u=(e.max.y-A.y)*v,h=(e.min.y-A.y)*v),s>h||u>l||((u>s||isNaN(s))&&(s=u),(h<l||isNaN(l))&&(l=h),S>=0?(d=(e.min.z-A.z)*S,p=(e.max.z-A.z)*S):(d=(e.max.z-A.z)*S,p=(e.min.z-A.z)*S),s>p||d>l)||((d>s||s!==s)&&(s=d),(p<l||l!==l)&&(l=p),l<0)?null:this.at(s>=0?s:l,i)}intersectsBox(e){return this.intersectBox(e,aa)!==null}intersectTriangle(e,i,s,l,u){fh.subVectors(i,e),cc.subVectors(s,e),hh.crossVectors(fh,cc);let h=this.direction.dot(hh),d;if(h>0){if(l)return null;d=1}else if(h<0)d=-1,h=-h;else return null;Ga.subVectors(this.origin,e);const p=d*this.direction.dot(cc.crossVectors(Ga,cc));if(p<0)return null;const m=d*this.direction.dot(fh.cross(Ga));if(m<0||p+m>h)return null;const v=-d*Ga.dot(hh);return v<0?null:this.at(v/h,u)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class tn{constructor(e,i,s,l,u,h,d,p,m,v,S,A,M,R,D,y){tn.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,s,l,u,h,d,p,m,v,S,A,M,R,D,y)}set(e,i,s,l,u,h,d,p,m,v,S,A,M,R,D,y){const x=this.elements;return x[0]=e,x[4]=i,x[8]=s,x[12]=l,x[1]=u,x[5]=h,x[9]=d,x[13]=p,x[2]=m,x[6]=v,x[10]=S,x[14]=A,x[3]=M,x[7]=R,x[11]=D,x[15]=y,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new tn().fromArray(this.elements)}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(e){const i=this.elements,s=e.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,s){return e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this}makeBasis(e,i,s){return this.set(e.x,i.x,s.x,0,e.y,i.y,s.y,0,e.z,i.z,s.z,0,0,0,0,1),this}extractRotation(e){const i=this.elements,s=e.elements,l=1/dr.setFromMatrixColumn(e,0).length(),u=1/dr.setFromMatrixColumn(e,1).length(),h=1/dr.setFromMatrixColumn(e,2).length();return i[0]=s[0]*l,i[1]=s[1]*l,i[2]=s[2]*l,i[3]=0,i[4]=s[4]*u,i[5]=s[5]*u,i[6]=s[6]*u,i[7]=0,i[8]=s[8]*h,i[9]=s[9]*h,i[10]=s[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,s=e.x,l=e.y,u=e.z,h=Math.cos(s),d=Math.sin(s),p=Math.cos(l),m=Math.sin(l),v=Math.cos(u),S=Math.sin(u);if(e.order==="XYZ"){const A=h*v,M=h*S,R=d*v,D=d*S;i[0]=p*v,i[4]=-p*S,i[8]=m,i[1]=M+R*m,i[5]=A-D*m,i[9]=-d*p,i[2]=D-A*m,i[6]=R+M*m,i[10]=h*p}else if(e.order==="YXZ"){const A=p*v,M=p*S,R=m*v,D=m*S;i[0]=A+D*d,i[4]=R*d-M,i[8]=h*m,i[1]=h*S,i[5]=h*v,i[9]=-d,i[2]=M*d-R,i[6]=D+A*d,i[10]=h*p}else if(e.order==="ZXY"){const A=p*v,M=p*S,R=m*v,D=m*S;i[0]=A-D*d,i[4]=-h*S,i[8]=R+M*d,i[1]=M+R*d,i[5]=h*v,i[9]=D-A*d,i[2]=-h*m,i[6]=d,i[10]=h*p}else if(e.order==="ZYX"){const A=h*v,M=h*S,R=d*v,D=d*S;i[0]=p*v,i[4]=R*m-M,i[8]=A*m+D,i[1]=p*S,i[5]=D*m+A,i[9]=M*m-R,i[2]=-m,i[6]=d*p,i[10]=h*p}else if(e.order==="YZX"){const A=h*p,M=h*m,R=d*p,D=d*m;i[0]=p*v,i[4]=D-A*S,i[8]=R*S+M,i[1]=S,i[5]=h*v,i[9]=-d*v,i[2]=-m*v,i[6]=M*S+R,i[10]=A-D*S}else if(e.order==="XZY"){const A=h*p,M=h*m,R=d*p,D=d*m;i[0]=p*v,i[4]=-S,i[8]=m*v,i[1]=A*S+D,i[5]=h*v,i[9]=M*S-R,i[2]=R*S-M,i[6]=d*v,i[10]=D*S+A}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(tM,e,eM)}lookAt(e,i,s){const l=this.elements;return ti.subVectors(e,i),ti.lengthSq()===0&&(ti.z=1),ti.normalize(),Ha.crossVectors(s,ti),Ha.lengthSq()===0&&(Math.abs(s.z)===1?ti.x+=1e-4:ti.z+=1e-4,ti.normalize(),Ha.crossVectors(s,ti)),Ha.normalize(),uc.crossVectors(ti,Ha),l[0]=Ha.x,l[4]=uc.x,l[8]=ti.x,l[1]=Ha.y,l[5]=uc.y,l[9]=ti.y,l[2]=Ha.z,l[6]=uc.z,l[10]=ti.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,u=this.elements,h=s[0],d=s[4],p=s[8],m=s[12],v=s[1],S=s[5],A=s[9],M=s[13],R=s[2],D=s[6],y=s[10],x=s[14],G=s[3],P=s[7],L=s[11],j=s[15],N=l[0],F=l[4],X=l[8],U=l[12],w=l[1],V=l[5],ot=l[9],tt=l[13],lt=l[2],vt=l[6],B=l[10],J=l[14],W=l[3],mt=l[7],Mt=l[11],z=l[15];return u[0]=h*N+d*w+p*lt+m*W,u[4]=h*F+d*V+p*vt+m*mt,u[8]=h*X+d*ot+p*B+m*Mt,u[12]=h*U+d*tt+p*J+m*z,u[1]=v*N+S*w+A*lt+M*W,u[5]=v*F+S*V+A*vt+M*mt,u[9]=v*X+S*ot+A*B+M*Mt,u[13]=v*U+S*tt+A*J+M*z,u[2]=R*N+D*w+y*lt+x*W,u[6]=R*F+D*V+y*vt+x*mt,u[10]=R*X+D*ot+y*B+x*Mt,u[14]=R*U+D*tt+y*J+x*z,u[3]=G*N+P*w+L*lt+j*W,u[7]=G*F+P*V+L*vt+j*mt,u[11]=G*X+P*ot+L*B+j*Mt,u[15]=G*U+P*tt+L*J+j*z,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[4],l=e[8],u=e[12],h=e[1],d=e[5],p=e[9],m=e[13],v=e[2],S=e[6],A=e[10],M=e[14],R=e[3],D=e[7],y=e[11],x=e[15];return R*(+u*p*S-l*m*S-u*d*A+s*m*A+l*d*M-s*p*M)+D*(+i*p*M-i*m*A+u*h*A-l*h*M+l*m*v-u*p*v)+y*(+i*m*S-i*d*M-u*h*S+s*h*M+u*d*v-s*m*v)+x*(-l*d*v-i*p*S+i*d*A+l*h*S-s*h*A+s*p*v)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,s){const l=this.elements;return e.isVector3?(l[12]=e.x,l[13]=e.y,l[14]=e.z):(l[12]=e,l[13]=i,l[14]=s),this}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],u=e[3],h=e[4],d=e[5],p=e[6],m=e[7],v=e[8],S=e[9],A=e[10],M=e[11],R=e[12],D=e[13],y=e[14],x=e[15],G=S*y*m-D*A*m+D*p*M-d*y*M-S*p*x+d*A*x,P=R*A*m-v*y*m-R*p*M+h*y*M+v*p*x-h*A*x,L=v*D*m-R*S*m+R*d*M-h*D*M-v*d*x+h*S*x,j=R*S*p-v*D*p-R*d*A+h*D*A+v*d*y-h*S*y,N=i*G+s*P+l*L+u*j;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const F=1/N;return e[0]=G*F,e[1]=(D*A*u-S*y*u-D*l*M+s*y*M+S*l*x-s*A*x)*F,e[2]=(d*y*u-D*p*u+D*l*m-s*y*m-d*l*x+s*p*x)*F,e[3]=(S*p*u-d*A*u-S*l*m+s*A*m+d*l*M-s*p*M)*F,e[4]=P*F,e[5]=(v*y*u-R*A*u+R*l*M-i*y*M-v*l*x+i*A*x)*F,e[6]=(R*p*u-h*y*u-R*l*m+i*y*m+h*l*x-i*p*x)*F,e[7]=(h*A*u-v*p*u+v*l*m-i*A*m-h*l*M+i*p*M)*F,e[8]=L*F,e[9]=(R*S*u-v*D*u-R*s*M+i*D*M+v*s*x-i*S*x)*F,e[10]=(h*D*u-R*d*u+R*s*m-i*D*m-h*s*x+i*d*x)*F,e[11]=(v*d*u-h*S*u-v*s*m+i*S*m+h*s*M-i*d*M)*F,e[12]=j*F,e[13]=(v*D*l-R*S*l+R*s*A-i*D*A-v*s*y+i*S*y)*F,e[14]=(R*d*l-h*D*l-R*s*p+i*D*p+h*s*y-i*d*y)*F,e[15]=(h*S*l-v*d*l+v*s*p-i*S*p-h*s*A+i*d*A)*F,this}scale(e){const i=this.elements,s=e.x,l=e.y,u=e.z;return i[0]*=s,i[4]*=l,i[8]*=u,i[1]*=s,i[5]*=l,i[9]*=u,i[2]*=s,i[6]*=l,i[10]*=u,i[3]*=s,i[7]*=l,i[11]*=u,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],s=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],l=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,s,l))}makeTranslation(e,i,s){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),s=Math.sin(e);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const s=Math.cos(i),l=Math.sin(i),u=1-s,h=e.x,d=e.y,p=e.z,m=u*h,v=u*d;return this.set(m*h+s,m*d-l*p,m*p+l*d,0,m*d+l*p,v*d+s,v*p-l*h,0,m*p-l*d,v*p+l*h,u*p*p+s,0,0,0,0,1),this}makeScale(e,i,s){return this.set(e,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(e,i,s,l,u,h){return this.set(1,s,u,0,e,1,h,0,i,l,1,0,0,0,0,1),this}compose(e,i,s){const l=this.elements,u=i._x,h=i._y,d=i._z,p=i._w,m=u+u,v=h+h,S=d+d,A=u*m,M=u*v,R=u*S,D=h*v,y=h*S,x=d*S,G=p*m,P=p*v,L=p*S,j=s.x,N=s.y,F=s.z;return l[0]=(1-(D+x))*j,l[1]=(M+L)*j,l[2]=(R-P)*j,l[3]=0,l[4]=(M-L)*N,l[5]=(1-(A+x))*N,l[6]=(y+G)*N,l[7]=0,l[8]=(R+P)*F,l[9]=(y-G)*F,l[10]=(1-(A+D))*F,l[11]=0,l[12]=e.x,l[13]=e.y,l[14]=e.z,l[15]=1,this}decompose(e,i,s){const l=this.elements;let u=dr.set(l[0],l[1],l[2]).length();const h=dr.set(l[4],l[5],l[6]).length(),d=dr.set(l[8],l[9],l[10]).length();this.determinant()<0&&(u=-u),e.x=l[12],e.y=l[13],e.z=l[14],Mi.copy(this);const m=1/u,v=1/h,S=1/d;return Mi.elements[0]*=m,Mi.elements[1]*=m,Mi.elements[2]*=m,Mi.elements[4]*=v,Mi.elements[5]*=v,Mi.elements[6]*=v,Mi.elements[8]*=S,Mi.elements[9]*=S,Mi.elements[10]*=S,i.setFromRotationMatrix(Mi),s.x=u,s.y=h,s.z=d,this}makePerspective(e,i,s,l,u,h,d=fa){const p=this.elements,m=2*u/(i-e),v=2*u/(s-l),S=(i+e)/(i-e),A=(s+l)/(s-l);let M,R;if(d===fa)M=-(h+u)/(h-u),R=-2*h*u/(h-u);else if(d===Oc)M=-h/(h-u),R=-h*u/(h-u);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=m,p[4]=0,p[8]=S,p[12]=0,p[1]=0,p[5]=v,p[9]=A,p[13]=0,p[2]=0,p[6]=0,p[10]=M,p[14]=R,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,s,l,u,h,d=fa){const p=this.elements,m=1/(i-e),v=1/(s-l),S=1/(h-u),A=(i+e)*m,M=(s+l)*v;let R,D;if(d===fa)R=(h+u)*S,D=-2*S;else if(d===Oc)R=u*S,D=-1*S;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=2*m,p[4]=0,p[8]=0,p[12]=-A,p[1]=0,p[5]=2*v,p[9]=0,p[13]=-M,p[2]=0,p[6]=0,p[10]=D,p[14]=-R,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<16;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<16;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e[i+9]=s[9],e[i+10]=s[10],e[i+11]=s[11],e[i+12]=s[12],e[i+13]=s[13],e[i+14]=s[14],e[i+15]=s[15],e}}const dr=new it,Mi=new tn,tM=new it(0,0,0),eM=new it(1,1,1),Ha=new it,uc=new it,ti=new it,Gv=new tn,Hv=new Wa;class Fi{constructor(e=0,i=0,s=0,l=Fi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=s,this._order=l}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,s,l=this._order){return this._x=e,this._y=i,this._z=s,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,s=!0){const l=e.elements,u=l[0],h=l[4],d=l[8],p=l[1],m=l[5],v=l[9],S=l[2],A=l[6],M=l[10];switch(i){case"XYZ":this._y=Math.asin(be(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-v,M),this._z=Math.atan2(-h,u)):(this._x=Math.atan2(A,m),this._z=0);break;case"YXZ":this._x=Math.asin(-be(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(d,M),this._z=Math.atan2(p,m)):(this._y=Math.atan2(-S,u),this._z=0);break;case"ZXY":this._x=Math.asin(be(A,-1,1)),Math.abs(A)<.9999999?(this._y=Math.atan2(-S,M),this._z=Math.atan2(-h,m)):(this._y=0,this._z=Math.atan2(p,u));break;case"ZYX":this._y=Math.asin(-be(S,-1,1)),Math.abs(S)<.9999999?(this._x=Math.atan2(A,M),this._z=Math.atan2(p,u)):(this._x=0,this._z=Math.atan2(-h,m));break;case"YZX":this._z=Math.asin(be(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(-v,m),this._y=Math.atan2(-S,u)):(this._x=0,this._y=Math.atan2(d,M));break;case"XZY":this._z=Math.asin(-be(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(A,m),this._y=Math.atan2(d,u)):(this._x=Math.atan2(-v,M),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,s){return Gv.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Gv,i,s)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return Hv.setFromEuler(this),this.setFromQuaternion(Hv,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Fi.DEFAULT_ORDER="XYZ";class Nd{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let nM=0;const Vv=new it,pr=new Wa,sa=new tn,fc=new it,No=new it,iM=new it,aM=new Wa,kv=new it(1,0,0),qv=new it(0,1,0),Xv=new it(0,0,1),jv={type:"added"},sM={type:"removed"},mr={type:"childadded",child:null},dh={type:"childremoved",child:null};class ii extends Nr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:nM++}),this.uuid=zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ii.DEFAULT_UP.clone();const e=new it,i=new Fi,s=new Wa,l=new it(1,1,1);function u(){s.setFromEuler(i,!1)}function h(){i.setFromQuaternion(s,void 0,!1)}i._onChange(u),s._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new tn},normalMatrix:{value:new de}}),this.matrix=new tn,this.matrixWorld=new tn,this.matrixAutoUpdate=ii.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ii.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return pr.setFromAxisAngle(e,i),this.quaternion.multiply(pr),this}rotateOnWorldAxis(e,i){return pr.setFromAxisAngle(e,i),this.quaternion.premultiply(pr),this}rotateX(e){return this.rotateOnAxis(kv,e)}rotateY(e){return this.rotateOnAxis(qv,e)}rotateZ(e){return this.rotateOnAxis(Xv,e)}translateOnAxis(e,i){return Vv.copy(e).applyQuaternion(this.quaternion),this.position.add(Vv.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(kv,e)}translateY(e){return this.translateOnAxis(qv,e)}translateZ(e){return this.translateOnAxis(Xv,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(sa.copy(this.matrixWorld).invert())}lookAt(e,i,s){e.isVector3?fc.copy(e):fc.set(e,i,s);const l=this.parent;this.updateWorldMatrix(!0,!1),No.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?sa.lookAt(No,fc,this.up):sa.lookAt(fc,No,this.up),this.quaternion.setFromRotationMatrix(sa),l&&(sa.extractRotation(l.matrixWorld),pr.setFromRotationMatrix(sa),this.quaternion.premultiply(pr.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(jv),mr.child=e,this.dispatchEvent(mr),mr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(sM),dh.child=e,this.dispatchEvent(dh),dh.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),sa.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),sa.multiply(e.parent.matrixWorld)),e.applyMatrix4(sa),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(jv),mr.child=e,this.dispatchEvent(mr),mr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let s=0,l=this.children.length;s<l;s++){const h=this.children[s].getObjectByProperty(e,i);if(h!==void 0)return h}}getObjectsByProperty(e,i,s=[]){this[e]===i&&s.push(this);const l=this.children;for(let u=0,h=l.length;u<h;u++)l[u].getObjectsByProperty(e,i,s);return s}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(No,e,iM),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(No,aM,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}traverse(e){e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].updateMatrixWorld(e)}updateWorldMatrix(e,i){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),i===!0){const l=this.children;for(let u=0,h=l.length;u<h;u++)l[u].updateWorldMatrix(!1,!0)}}toJSON(e){const i=e===void 0||typeof e=="string",s={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,this.name!==""&&(l.name=this.name),this.castShadow===!0&&(l.castShadow=!0),this.receiveShadow===!0&&(l.receiveShadow=!0),this.visible===!1&&(l.visible=!1),this.frustumCulled===!1&&(l.frustumCulled=!1),this.renderOrder!==0&&(l.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(l.matrixAutoUpdate=!1),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(l.type="BatchedMesh",l.perObjectFrustumCulled=this.perObjectFrustumCulled,l.sortObjects=this.sortObjects,l.drawRanges=this._drawRanges,l.reservedRanges=this._reservedRanges,l.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),l.instanceInfo=this._instanceInfo.map(d=>({...d})),l.availableInstanceIds=this._availableInstanceIds.slice(),l.availableGeometryIds=this._availableGeometryIds.slice(),l.nextIndexStart=this._nextIndexStart,l.nextVertexStart=this._nextVertexStart,l.geometryCount=this._geometryCount,l.maxInstanceCount=this._maxInstanceCount,l.maxVertexCount=this._maxVertexCount,l.maxIndexCount=this._maxIndexCount,l.geometryInitialized=this._geometryInitialized,l.matricesTexture=this._matricesTexture.toJSON(e),l.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(l.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(l.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(l.boundingBox=this.boundingBox.toJSON()));function u(d,p){return d[p.uuid]===void 0&&(d[p.uuid]=p.toJSON(e)),p.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=u(e.geometries,this.geometry);const d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){const p=d.shapes;if(Array.isArray(p))for(let m=0,v=p.length;m<v;m++){const S=p[m];u(e.shapes,S)}else u(e.shapes,p)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(u(e.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const d=[];for(let p=0,m=this.material.length;p<m;p++)d.push(u(e.materials,this.material[p]));l.material=d}else l.material=u(e.materials,this.material);if(this.children.length>0){l.children=[];for(let d=0;d<this.children.length;d++)l.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){l.animations=[];for(let d=0;d<this.animations.length;d++){const p=this.animations[d];l.animations.push(u(e.animations,p))}}if(i){const d=h(e.geometries),p=h(e.materials),m=h(e.textures),v=h(e.images),S=h(e.shapes),A=h(e.skeletons),M=h(e.animations),R=h(e.nodes);d.length>0&&(s.geometries=d),p.length>0&&(s.materials=p),m.length>0&&(s.textures=m),v.length>0&&(s.images=v),S.length>0&&(s.shapes=S),A.length>0&&(s.skeletons=A),M.length>0&&(s.animations=M),R.length>0&&(s.nodes=R)}return s.object=l,s;function h(d){const p=[];for(const m in d){const v=d[m];delete v.metadata,p.push(v)}return p}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let s=0;s<e.children.length;s++){const l=e.children[s];this.add(l.clone())}return this}}ii.DEFAULT_UP=new it(0,1,0);ii.DEFAULT_MATRIX_AUTO_UPDATE=!0;ii.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Ei=new it,ra=new it,ph=new it,oa=new it,gr=new it,vr=new it,Wv=new it,mh=new it,gh=new it,vh=new it,xh=new sn,Sh=new sn,Ah=new sn;class Ti{constructor(e=new it,i=new it,s=new it){this.a=e,this.b=i,this.c=s}static getNormal(e,i,s,l){l.subVectors(s,i),Ei.subVectors(e,i),l.cross(Ei);const u=l.lengthSq();return u>0?l.multiplyScalar(1/Math.sqrt(u)):l.set(0,0,0)}static getBarycoord(e,i,s,l,u){Ei.subVectors(l,i),ra.subVectors(s,i),ph.subVectors(e,i);const h=Ei.dot(Ei),d=Ei.dot(ra),p=Ei.dot(ph),m=ra.dot(ra),v=ra.dot(ph),S=h*m-d*d;if(S===0)return u.set(0,0,0),null;const A=1/S,M=(m*p-d*v)*A,R=(h*v-d*p)*A;return u.set(1-M-R,R,M)}static containsPoint(e,i,s,l){return this.getBarycoord(e,i,s,l,oa)===null?!1:oa.x>=0&&oa.y>=0&&oa.x+oa.y<=1}static getInterpolation(e,i,s,l,u,h,d,p){return this.getBarycoord(e,i,s,l,oa)===null?(p.x=0,p.y=0,"z"in p&&(p.z=0),"w"in p&&(p.w=0),null):(p.setScalar(0),p.addScaledVector(u,oa.x),p.addScaledVector(h,oa.y),p.addScaledVector(d,oa.z),p)}static getInterpolatedAttribute(e,i,s,l,u,h){return xh.setScalar(0),Sh.setScalar(0),Ah.setScalar(0),xh.fromBufferAttribute(e,i),Sh.fromBufferAttribute(e,s),Ah.fromBufferAttribute(e,l),h.setScalar(0),h.addScaledVector(xh,u.x),h.addScaledVector(Sh,u.y),h.addScaledVector(Ah,u.z),h}static isFrontFacing(e,i,s,l){return Ei.subVectors(s,i),ra.subVectors(e,i),Ei.cross(ra).dot(l)<0}set(e,i,s){return this.a.copy(e),this.b.copy(i),this.c.copy(s),this}setFromPointsAndIndices(e,i,s,l){return this.a.copy(e[i]),this.b.copy(e[s]),this.c.copy(e[l]),this}setFromAttributeAndIndices(e,i,s,l){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,s),this.c.fromBufferAttribute(e,l),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ei.subVectors(this.c,this.b),ra.subVectors(this.a,this.b),Ei.cross(ra).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Ti.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return Ti.getBarycoord(e,this.a,this.b,this.c,i)}getInterpolation(e,i,s,l,u){return Ti.getInterpolation(e,this.a,this.b,this.c,i,s,l,u)}containsPoint(e){return Ti.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Ti.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const s=this.a,l=this.b,u=this.c;let h,d;gr.subVectors(l,s),vr.subVectors(u,s),mh.subVectors(e,s);const p=gr.dot(mh),m=vr.dot(mh);if(p<=0&&m<=0)return i.copy(s);gh.subVectors(e,l);const v=gr.dot(gh),S=vr.dot(gh);if(v>=0&&S<=v)return i.copy(l);const A=p*S-v*m;if(A<=0&&p>=0&&v<=0)return h=p/(p-v),i.copy(s).addScaledVector(gr,h);vh.subVectors(e,u);const M=gr.dot(vh),R=vr.dot(vh);if(R>=0&&M<=R)return i.copy(u);const D=M*m-p*R;if(D<=0&&m>=0&&R<=0)return d=m/(m-R),i.copy(s).addScaledVector(vr,d);const y=v*R-M*S;if(y<=0&&S-v>=0&&M-R>=0)return Wv.subVectors(u,l),d=(S-v)/(S-v+(M-R)),i.copy(l).addScaledVector(Wv,d);const x=1/(y+D+A);return h=D*x,d=A*x,i.copy(s).addScaledVector(gr,h).addScaledVector(vr,d)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const q0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Va={h:0,s:0,l:0},hc={h:0,s:0,l:0};function yh(o,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?o+(e-o)*6*i:i<1/2?e:i<2/3?o+(e-o)*6*(2/3-i):o}class Fe{constructor(e,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,s)}set(e,i,s){if(i===void 0&&s===void 0){const l=e;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(e,i,s);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=di){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ne.colorSpaceToWorking(this,i),this}setRGB(e,i,s,l=Ne.workingColorSpace){return this.r=e,this.g=i,this.b=s,Ne.colorSpaceToWorking(this,l),this}setHSL(e,i,s,l=Ne.workingColorSpace){if(e=Dd(e,1),i=be(i,0,1),s=be(s,0,1),i===0)this.r=this.g=this.b=s;else{const u=s<=.5?s*(1+i):s+i-s*i,h=2*s-u;this.r=yh(h,u,e+1/3),this.g=yh(h,u,e),this.b=yh(h,u,e-1/3)}return Ne.colorSpaceToWorking(this,l),this}setStyle(e,i=di){function s(u){u!==void 0&&parseFloat(u)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(e)){let u;const h=l[1],d=l[2];switch(h){case"rgb":case"rgba":if(u=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(u[4]),this.setRGB(Math.min(255,parseInt(u[1],10))/255,Math.min(255,parseInt(u[2],10))/255,Math.min(255,parseInt(u[3],10))/255,i);if(u=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(u[4]),this.setRGB(Math.min(100,parseInt(u[1],10))/100,Math.min(100,parseInt(u[2],10))/100,Math.min(100,parseInt(u[3],10))/100,i);break;case"hsl":case"hsla":if(u=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(u[4]),this.setHSL(parseFloat(u[1])/360,parseFloat(u[2])/100,parseFloat(u[3])/100,i);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(e)){const u=l[1],h=u.length;if(h===3)return this.setRGB(parseInt(u.charAt(0),16)/15,parseInt(u.charAt(1),16)/15,parseInt(u.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(u,16),i);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=di){const s=q0[e.toLowerCase()];return s!==void 0?this.setHex(s,i):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ha(e.r),this.g=ha(e.g),this.b=ha(e.b),this}copyLinearToSRGB(e){return this.r=Cr(e.r),this.g=Cr(e.g),this.b=Cr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=di){return Ne.workingToColorSpace(wn.copy(this),e),Math.round(be(wn.r*255,0,255))*65536+Math.round(be(wn.g*255,0,255))*256+Math.round(be(wn.b*255,0,255))}getHexString(e=di){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=Ne.workingColorSpace){Ne.workingToColorSpace(wn.copy(this),i);const s=wn.r,l=wn.g,u=wn.b,h=Math.max(s,l,u),d=Math.min(s,l,u);let p,m;const v=(d+h)/2;if(d===h)p=0,m=0;else{const S=h-d;switch(m=v<=.5?S/(h+d):S/(2-h-d),h){case s:p=(l-u)/S+(l<u?6:0);break;case l:p=(u-s)/S+2;break;case u:p=(s-l)/S+4;break}p/=6}return e.h=p,e.s=m,e.l=v,e}getRGB(e,i=Ne.workingColorSpace){return Ne.workingToColorSpace(wn.copy(this),i),e.r=wn.r,e.g=wn.g,e.b=wn.b,e}getStyle(e=di){Ne.workingToColorSpace(wn.copy(this),e);const i=wn.r,s=wn.g,l=wn.b;return e!==di?`color(${e} ${i.toFixed(3)} ${s.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(l*255)})`}offsetHSL(e,i,s){return this.getHSL(Va),this.setHSL(Va.h+e,Va.s+i,Va.l+s)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,s){return this.r=e.r+(i.r-e.r)*s,this.g=e.g+(i.g-e.g)*s,this.b=e.b+(i.b-e.b)*s,this}lerpHSL(e,i){this.getHSL(Va),e.getHSL(hc);const s=Fo(Va.h,hc.h,i),l=Fo(Va.s,hc.s,i),u=Fo(Va.l,hc.l,i);return this.setHSL(s,l,u),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,s=this.g,l=this.b,u=e.elements;return this.r=u[0]*i+u[3]*s+u[6]*l,this.g=u[1]*i+u[4]*s+u[7]*l,this.b=u[2]*i+u[5]*s+u[8]*l,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const wn=new Fe;Fe.NAMES=q0;let rM=0;class Ic extends Nr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rM++}),this.uuid=zr(),this.name="",this.type="Material",this.blending=br,this.side=Ya,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Nh,this.blendDst=zh,this.blendEquation=Es,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Fe(0,0,0),this.blendAlpha=0,this.depthFunc=wr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lv,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lr,this.stencilZFail=lr,this.stencilZPass=lr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const s=e[i];if(s===void 0){console.warn(`THREE.Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){console.warn(`THREE.Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(s):l&&l.isVector3&&s&&s.isVector3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const s={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.color&&this.color.isColor&&(s.color=this.color.getHex()),this.roughness!==void 0&&(s.roughness=this.roughness),this.metalness!==void 0&&(s.metalness=this.metalness),this.sheen!==void 0&&(s.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(s.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(s.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(s.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(s.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(s.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(s.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(s.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(s.shininess=this.shininess),this.clearcoat!==void 0&&(s.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(s.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(s.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(s.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(s.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,s.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(s.dispersion=this.dispersion),this.iridescence!==void 0&&(s.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(s.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(s.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(s.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(s.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(s.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(s.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(s.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(s.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(s.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(s.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(s.lightMap=this.lightMap.toJSON(e).uuid,s.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(s.aoMap=this.aoMap.toJSON(e).uuid,s.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(s.bumpMap=this.bumpMap.toJSON(e).uuid,s.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(s.normalMap=this.normalMap.toJSON(e).uuid,s.normalMapType=this.normalMapType,s.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(s.displacementMap=this.displacementMap.toJSON(e).uuid,s.displacementScale=this.displacementScale,s.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(s.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(s.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(s.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(s.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(s.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(s.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(s.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(s.combine=this.combine)),this.envMapRotation!==void 0&&(s.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(s.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(s.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(s.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(s.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(s.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(s.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(s.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(s.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(s.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(s.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(s.size=this.size),this.shadowSide!==null&&(s.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(s.sizeAttenuation=this.sizeAttenuation),this.blending!==br&&(s.blending=this.blending),this.side!==Ya&&(s.side=this.side),this.vertexColors===!0&&(s.vertexColors=!0),this.opacity<1&&(s.opacity=this.opacity),this.transparent===!0&&(s.transparent=!0),this.blendSrc!==Nh&&(s.blendSrc=this.blendSrc),this.blendDst!==zh&&(s.blendDst=this.blendDst),this.blendEquation!==Es&&(s.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(s.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(s.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(s.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(s.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(s.blendAlpha=this.blendAlpha),this.depthFunc!==wr&&(s.depthFunc=this.depthFunc),this.depthTest===!1&&(s.depthTest=this.depthTest),this.depthWrite===!1&&(s.depthWrite=this.depthWrite),this.colorWrite===!1&&(s.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(s.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Lv&&(s.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(s.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(s.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==lr&&(s.stencilFail=this.stencilFail),this.stencilZFail!==lr&&(s.stencilZFail=this.stencilZFail),this.stencilZPass!==lr&&(s.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(s.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(s.rotation=this.rotation),this.polygonOffset===!0&&(s.polygonOffset=!0),this.polygonOffsetFactor!==0&&(s.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(s.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(s.linewidth=this.linewidth),this.dashSize!==void 0&&(s.dashSize=this.dashSize),this.gapSize!==void 0&&(s.gapSize=this.gapSize),this.scale!==void 0&&(s.scale=this.scale),this.dithering===!0&&(s.dithering=!0),this.alphaTest>0&&(s.alphaTest=this.alphaTest),this.alphaHash===!0&&(s.alphaHash=!0),this.alphaToCoverage===!0&&(s.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(s.premultipliedAlpha=!0),this.forceSinglePass===!0&&(s.forceSinglePass=!0),this.wireframe===!0&&(s.wireframe=!0),this.wireframeLinewidth>1&&(s.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(s.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(s.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(s.flatShading=!0),this.visible===!1&&(s.visible=!1),this.toneMapped===!1&&(s.toneMapped=!1),this.fog===!1&&(s.fog=!1),Object.keys(this.userData).length>0&&(s.userData=this.userData);function l(u){const h=[];for(const d in u){const p=u[d];delete p.metadata,h.push(p)}return h}if(i){const u=l(e.textures),h=l(e.images);u.length>0&&(s.textures=u),h.length>0&&(s.images=h)}return s}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let s=null;if(i!==null){const l=i.length;s=new Array(l);for(let u=0;u!==l;++u)s[u]=i[u].clone()}return this.clippingPlanes=s,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class X0 extends Ic{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fi,this.combine=D0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const un=new it,dc=new xe;let oM=0;class Bi{constructor(e,i,s=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:oM++}),this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=s,this.usage=Nv,this.updateRanges=[],this.gpuType=ua,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,i,s){e*=this.itemSize,s*=i.itemSize;for(let l=0,u=this.itemSize;l<u;l++)this.array[e+l]=i.array[s+l];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,s=this.count;i<s;i++)dc.fromBufferAttribute(this,i),dc.applyMatrix3(e),this.setXY(i,dc.x,dc.y);else if(this.itemSize===3)for(let i=0,s=this.count;i<s;i++)un.fromBufferAttribute(this,i),un.applyMatrix3(e),this.setXYZ(i,un.x,un.y,un.z);return this}applyMatrix4(e){for(let i=0,s=this.count;i<s;i++)un.fromBufferAttribute(this,i),un.applyMatrix4(e),this.setXYZ(i,un.x,un.y,un.z);return this}applyNormalMatrix(e){for(let i=0,s=this.count;i<s;i++)un.fromBufferAttribute(this,i),un.applyNormalMatrix(e),this.setXYZ(i,un.x,un.y,un.z);return this}transformDirection(e){for(let i=0,s=this.count;i<s;i++)un.fromBufferAttribute(this,i),un.transformDirection(e),this.setXYZ(i,un.x,un.y,un.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let s=this.array[e*this.itemSize+i];return this.normalized&&(s=Mr(s,this.array)),s}setComponent(e,i,s){return this.normalized&&(s=On(s,this.array)),this.array[e*this.itemSize+i]=s,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=Mr(i,this.array)),i}setX(e,i){return this.normalized&&(i=On(i,this.array)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=Mr(i,this.array)),i}setY(e,i){return this.normalized&&(i=On(i,this.array)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=Mr(i,this.array)),i}setZ(e,i){return this.normalized&&(i=On(i,this.array)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=Mr(i,this.array)),i}setW(e,i){return this.normalized&&(i=On(i,this.array)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,s){return e*=this.itemSize,this.normalized&&(i=On(i,this.array),s=On(s,this.array)),this.array[e+0]=i,this.array[e+1]=s,this}setXYZ(e,i,s,l){return e*=this.itemSize,this.normalized&&(i=On(i,this.array),s=On(s,this.array),l=On(l,this.array)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this}setXYZW(e,i,s,l,u){return e*=this.itemSize,this.normalized&&(i=On(i,this.array),s=On(s,this.array),l=On(l,this.array),u=On(u,this.array)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this.array[e+3]=u,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Nv&&(e.usage=this.usage),e}}class j0 extends Bi{constructor(e,i,s){super(new Uint16Array(e),i,s)}}class W0 extends Bi{constructor(e,i,s){super(new Uint32Array(e),i,s)}}class Ka extends Bi{constructor(e,i,s){super(new Float32Array(e),i,s)}}let lM=0;const hi=new tn,Mh=new ii,xr=new it,ei=new Xo,zo=new Xo,gn=new it;class Qa extends Nr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:lM++}),this.uuid=zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(H0(e)?W0:j0)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,s=0){this.groups.push({start:e,count:i,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const u=new de().getNormalMatrix(e);s.applyNormalMatrix(u),s.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(e),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return hi.makeRotationFromQuaternion(e),this.applyMatrix4(hi),this}rotateX(e){return hi.makeRotationX(e),this.applyMatrix4(hi),this}rotateY(e){return hi.makeRotationY(e),this.applyMatrix4(hi),this}rotateZ(e){return hi.makeRotationZ(e),this.applyMatrix4(hi),this}translate(e,i,s){return hi.makeTranslation(e,i,s),this.applyMatrix4(hi),this}scale(e,i,s){return hi.makeScale(e,i,s),this.applyMatrix4(hi),this}lookAt(e){return Mh.lookAt(e),Mh.updateMatrix(),this.applyMatrix4(Mh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(xr).negate(),this.translate(xr.x,xr.y,xr.z),this}setFromPoints(e){const i=this.getAttribute("position");if(i===void 0){const s=[];for(let l=0,u=e.length;l<u;l++){const h=e[l];s.push(h.x,h.y,h.z||0)}this.setAttribute("position",new Ka(s,3))}else{const s=Math.min(e.length,i.count);for(let l=0;l<s;l++){const u=e[l];i.setXYZ(l,u.x,u.y,u.z||0)}e.length>i.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xo);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new it(-1/0,-1/0,-1/0),new it(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let s=0,l=i.length;s<l;s++){const u=i[s];ei.setFromBufferAttribute(u),this.morphTargetsRelative?(gn.addVectors(this.boundingBox.min,ei.min),this.boundingBox.expandByPoint(gn),gn.addVectors(this.boundingBox.max,ei.max),this.boundingBox.expandByPoint(gn)):(this.boundingBox.expandByPoint(ei.min),this.boundingBox.expandByPoint(ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ld);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new it,1/0);return}if(e){const s=this.boundingSphere.center;if(ei.setFromBufferAttribute(e),i)for(let u=0,h=i.length;u<h;u++){const d=i[u];zo.setFromBufferAttribute(d),this.morphTargetsRelative?(gn.addVectors(ei.min,zo.min),ei.expandByPoint(gn),gn.addVectors(ei.max,zo.max),ei.expandByPoint(gn)):(ei.expandByPoint(zo.min),ei.expandByPoint(zo.max))}ei.getCenter(s);let l=0;for(let u=0,h=e.count;u<h;u++)gn.fromBufferAttribute(e,u),l=Math.max(l,s.distanceToSquared(gn));if(i)for(let u=0,h=i.length;u<h;u++){const d=i[u],p=this.morphTargetsRelative;for(let m=0,v=d.count;m<v;m++)gn.fromBufferAttribute(d,m),p&&(xr.fromBufferAttribute(e,m),gn.add(xr)),l=Math.max(l,s.distanceToSquared(gn))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=i.position,l=i.normal,u=i.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Bi(new Float32Array(4*s.count),4));const h=this.getAttribute("tangent"),d=[],p=[];for(let X=0;X<s.count;X++)d[X]=new it,p[X]=new it;const m=new it,v=new it,S=new it,A=new xe,M=new xe,R=new xe,D=new it,y=new it;function x(X,U,w){m.fromBufferAttribute(s,X),v.fromBufferAttribute(s,U),S.fromBufferAttribute(s,w),A.fromBufferAttribute(u,X),M.fromBufferAttribute(u,U),R.fromBufferAttribute(u,w),v.sub(m),S.sub(m),M.sub(A),R.sub(A);const V=1/(M.x*R.y-R.x*M.y);isFinite(V)&&(D.copy(v).multiplyScalar(R.y).addScaledVector(S,-M.y).multiplyScalar(V),y.copy(S).multiplyScalar(M.x).addScaledVector(v,-R.x).multiplyScalar(V),d[X].add(D),d[U].add(D),d[w].add(D),p[X].add(y),p[U].add(y),p[w].add(y))}let G=this.groups;G.length===0&&(G=[{start:0,count:e.count}]);for(let X=0,U=G.length;X<U;++X){const w=G[X],V=w.start,ot=w.count;for(let tt=V,lt=V+ot;tt<lt;tt+=3)x(e.getX(tt+0),e.getX(tt+1),e.getX(tt+2))}const P=new it,L=new it,j=new it,N=new it;function F(X){j.fromBufferAttribute(l,X),N.copy(j);const U=d[X];P.copy(U),P.sub(j.multiplyScalar(j.dot(U))).normalize(),L.crossVectors(N,U);const V=L.dot(p[X])<0?-1:1;h.setXYZW(X,P.x,P.y,P.z,V)}for(let X=0,U=G.length;X<U;++X){const w=G[X],V=w.start,ot=w.count;for(let tt=V,lt=V+ot;tt<lt;tt+=3)F(e.getX(tt+0)),F(e.getX(tt+1)),F(e.getX(tt+2))}}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let s=this.getAttribute("normal");if(s===void 0)s=new Bi(new Float32Array(i.count*3),3),this.setAttribute("normal",s);else for(let A=0,M=s.count;A<M;A++)s.setXYZ(A,0,0,0);const l=new it,u=new it,h=new it,d=new it,p=new it,m=new it,v=new it,S=new it;if(e)for(let A=0,M=e.count;A<M;A+=3){const R=e.getX(A+0),D=e.getX(A+1),y=e.getX(A+2);l.fromBufferAttribute(i,R),u.fromBufferAttribute(i,D),h.fromBufferAttribute(i,y),v.subVectors(h,u),S.subVectors(l,u),v.cross(S),d.fromBufferAttribute(s,R),p.fromBufferAttribute(s,D),m.fromBufferAttribute(s,y),d.add(v),p.add(v),m.add(v),s.setXYZ(R,d.x,d.y,d.z),s.setXYZ(D,p.x,p.y,p.z),s.setXYZ(y,m.x,m.y,m.z)}else for(let A=0,M=i.count;A<M;A+=3)l.fromBufferAttribute(i,A+0),u.fromBufferAttribute(i,A+1),h.fromBufferAttribute(i,A+2),v.subVectors(h,u),S.subVectors(l,u),v.cross(S),s.setXYZ(A+0,v.x,v.y,v.z),s.setXYZ(A+1,v.x,v.y,v.z),s.setXYZ(A+2,v.x,v.y,v.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,s=e.count;i<s;i++)gn.fromBufferAttribute(e,i),gn.normalize(),e.setXYZ(i,gn.x,gn.y,gn.z)}toNonIndexed(){function e(d,p){const m=d.array,v=d.itemSize,S=d.normalized,A=new m.constructor(p.length*v);let M=0,R=0;for(let D=0,y=p.length;D<y;D++){d.isInterleavedBufferAttribute?M=p[D]*d.data.stride+d.offset:M=p[D]*v;for(let x=0;x<v;x++)A[R++]=m[M++]}return new Bi(A,v,S)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new Qa,s=this.index.array,l=this.attributes;for(const d in l){const p=l[d],m=e(p,s);i.setAttribute(d,m)}const u=this.morphAttributes;for(const d in u){const p=[],m=u[d];for(let v=0,S=m.length;v<S;v++){const A=m[v],M=e(A,s);p.push(M)}i.morphAttributes[d]=p}i.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let d=0,p=h.length;d<p;d++){const m=h[d];i.addGroup(m.start,m.count,m.materialIndex)}return i}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const p=this.parameters;for(const m in p)p[m]!==void 0&&(e[m]=p[m]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const s=this.attributes;for(const p in s){const m=s[p];e.data.attributes[p]=m.toJSON(e.data)}const l={};let u=!1;for(const p in this.morphAttributes){const m=this.morphAttributes[p],v=[];for(let S=0,A=m.length;S<A;S++){const M=m[S];v.push(M.toJSON(e.data))}v.length>0&&(l[p]=v,u=!0)}u&&(e.data.morphAttributes=l,e.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(e.data.groups=JSON.parse(JSON.stringify(h)));const d=this.boundingSphere;return d!==null&&(e.data.boundingSphere=d.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const s=e.index;s!==null&&this.setIndex(s.clone());const l=e.attributes;for(const m in l){const v=l[m];this.setAttribute(m,v.clone(i))}const u=e.morphAttributes;for(const m in u){const v=[],S=u[m];for(let A=0,M=S.length;A<M;A++)v.push(S[A].clone(i));this.morphAttributes[m]=v}this.morphTargetsRelative=e.morphTargetsRelative;const h=e.groups;for(let m=0,v=h.length;m<v;m++){const S=h[m];this.addGroup(S.start,S.count,S.materialIndex)}const d=e.boundingBox;d!==null&&(this.boundingBox=d.clone());const p=e.boundingSphere;return p!==null&&(this.boundingSphere=p.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Kv=new tn,vs=new k0,pc=new Ld,Yv=new it,mc=new it,gc=new it,vc=new it,Eh=new it,xc=new it,Qv=new it,Sc=new it;class Ri extends ii{constructor(e=new Qa,i=new X0){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let u=0,h=l.length;u<h;u++){const d=l[u].name||String(u);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=u}}}}getVertexPosition(e,i){const s=this.geometry,l=s.attributes.position,u=s.morphAttributes.position,h=s.morphTargetsRelative;i.fromBufferAttribute(l,e);const d=this.morphTargetInfluences;if(u&&d){xc.set(0,0,0);for(let p=0,m=u.length;p<m;p++){const v=d[p],S=u[p];v!==0&&(Eh.fromBufferAttribute(S,e),h?xc.addScaledVector(Eh,v):xc.addScaledVector(Eh.sub(i),v))}i.add(xc)}return i}raycast(e,i){const s=this.geometry,l=this.material,u=this.matrixWorld;l!==void 0&&(s.boundingSphere===null&&s.computeBoundingSphere(),pc.copy(s.boundingSphere),pc.applyMatrix4(u),vs.copy(e.ray).recast(e.near),!(pc.containsPoint(vs.origin)===!1&&(vs.intersectSphere(pc,Yv)===null||vs.origin.distanceToSquared(Yv)>(e.far-e.near)**2))&&(Kv.copy(u).invert(),vs.copy(e.ray).applyMatrix4(Kv),!(s.boundingBox!==null&&vs.intersectsBox(s.boundingBox)===!1)&&this._computeIntersections(e,i,vs)))}_computeIntersections(e,i,s){let l;const u=this.geometry,h=this.material,d=u.index,p=u.attributes.position,m=u.attributes.uv,v=u.attributes.uv1,S=u.attributes.normal,A=u.groups,M=u.drawRange;if(d!==null)if(Array.isArray(h))for(let R=0,D=A.length;R<D;R++){const y=A[R],x=h[y.materialIndex],G=Math.max(y.start,M.start),P=Math.min(d.count,Math.min(y.start+y.count,M.start+M.count));for(let L=G,j=P;L<j;L+=3){const N=d.getX(L),F=d.getX(L+1),X=d.getX(L+2);l=Ac(this,x,e,s,m,v,S,N,F,X),l&&(l.faceIndex=Math.floor(L/3),l.face.materialIndex=y.materialIndex,i.push(l))}}else{const R=Math.max(0,M.start),D=Math.min(d.count,M.start+M.count);for(let y=R,x=D;y<x;y+=3){const G=d.getX(y),P=d.getX(y+1),L=d.getX(y+2);l=Ac(this,h,e,s,m,v,S,G,P,L),l&&(l.faceIndex=Math.floor(y/3),i.push(l))}}else if(p!==void 0)if(Array.isArray(h))for(let R=0,D=A.length;R<D;R++){const y=A[R],x=h[y.materialIndex],G=Math.max(y.start,M.start),P=Math.min(p.count,Math.min(y.start+y.count,M.start+M.count));for(let L=G,j=P;L<j;L+=3){const N=L,F=L+1,X=L+2;l=Ac(this,x,e,s,m,v,S,N,F,X),l&&(l.faceIndex=Math.floor(L/3),l.face.materialIndex=y.materialIndex,i.push(l))}}else{const R=Math.max(0,M.start),D=Math.min(p.count,M.start+M.count);for(let y=R,x=D;y<x;y+=3){const G=y,P=y+1,L=y+2;l=Ac(this,h,e,s,m,v,S,G,P,L),l&&(l.faceIndex=Math.floor(y/3),i.push(l))}}}}function cM(o,e,i,s,l,u,h,d){let p;if(e.side===Wn?p=s.intersectTriangle(h,u,l,!0,d):p=s.intersectTriangle(l,u,h,e.side===Ya,d),p===null)return null;Sc.copy(d),Sc.applyMatrix4(o.matrixWorld);const m=i.ray.origin.distanceTo(Sc);return m<i.near||m>i.far?null:{distance:m,point:Sc.clone(),object:o}}function Ac(o,e,i,s,l,u,h,d,p,m){o.getVertexPosition(d,mc),o.getVertexPosition(p,gc),o.getVertexPosition(m,vc);const v=cM(o,e,i,s,mc,gc,vc,Qv);if(v){const S=new it;Ti.getBarycoord(Qv,mc,gc,vc,S),l&&(v.uv=Ti.getInterpolatedAttribute(l,d,p,m,S,new xe)),u&&(v.uv1=Ti.getInterpolatedAttribute(u,d,p,m,S,new xe)),h&&(v.normal=Ti.getInterpolatedAttribute(h,d,p,m,S,new it),v.normal.dot(s.direction)>0&&v.normal.multiplyScalar(-1));const A={a:d,b:p,c:m,normal:new it,materialIndex:0};Ti.getNormal(mc,gc,vc,A.normal),v.face=A,v.barycoord=S}return v}class jo extends Qa{constructor(e=1,i=1,s=1,l=1,u=1,h=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:s,widthSegments:l,heightSegments:u,depthSegments:h};const d=this;l=Math.floor(l),u=Math.floor(u),h=Math.floor(h);const p=[],m=[],v=[],S=[];let A=0,M=0;R("z","y","x",-1,-1,s,i,e,h,u,0),R("z","y","x",1,-1,s,i,-e,h,u,1),R("x","z","y",1,1,e,s,i,l,h,2),R("x","z","y",1,-1,e,s,-i,l,h,3),R("x","y","z",1,-1,e,i,s,l,u,4),R("x","y","z",-1,-1,e,i,-s,l,u,5),this.setIndex(p),this.setAttribute("position",new Ka(m,3)),this.setAttribute("normal",new Ka(v,3)),this.setAttribute("uv",new Ka(S,2));function R(D,y,x,G,P,L,j,N,F,X,U){const w=L/F,V=j/X,ot=L/2,tt=j/2,lt=N/2,vt=F+1,B=X+1;let J=0,W=0;const mt=new it;for(let Mt=0;Mt<B;Mt++){const z=Mt*V-tt;for(let $=0;$<vt;$++){const Et=$*w-ot;mt[D]=Et*G,mt[y]=z*P,mt[x]=lt,m.push(mt.x,mt.y,mt.z),mt[D]=0,mt[y]=0,mt[x]=N>0?1:-1,v.push(mt.x,mt.y,mt.z),S.push($/F),S.push(1-Mt/X),J+=1}}for(let Mt=0;Mt<X;Mt++)for(let z=0;z<F;z++){const $=A+z+vt*Mt,Et=A+z+vt*(Mt+1),Q=A+(z+1)+vt*(Mt+1),ft=A+(z+1)+vt*Mt;p.push($,Et,ft),p.push(Et,Q,ft),W+=6}d.addGroup(M,W,U),M+=W,A+=J}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new jo(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Lr(o){const e={};for(const i in o){e[i]={};for(const s in o[i]){const l=o[i][s];l&&(l.isColor||l.isMatrix3||l.isMatrix4||l.isVector2||l.isVector3||l.isVector4||l.isTexture||l.isQuaternion)?l.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][s]=null):e[i][s]=l.clone():Array.isArray(l)?e[i][s]=l.slice():e[i][s]=l}}return e}function Pn(o){const e={};for(let i=0;i<o.length;i++){const s=Lr(o[i]);for(const l in s)e[l]=s[l]}return e}function uM(o){const e=[];for(let i=0;i<o.length;i++)e.push(o[i].clone());return e}function K0(o){const e=o.getRenderTarget();return e===null?o.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ne.workingColorSpace}const fM={clone:Lr,merge:Pn};var hM=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,dM=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ii extends Ic{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hM,this.fragmentShader=dM,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Lr(e.uniforms),this.uniformsGroups=uM(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const h=this.uniforms[l].value;h&&h.isTexture?i.uniforms[l]={type:"t",value:h.toJSON(e).uuid}:h&&h.isColor?i.uniforms[l]={type:"c",value:h.getHex()}:h&&h.isVector2?i.uniforms[l]={type:"v2",value:h.toArray()}:h&&h.isVector3?i.uniforms[l]={type:"v3",value:h.toArray()}:h&&h.isVector4?i.uniforms[l]={type:"v4",value:h.toArray()}:h&&h.isMatrix3?i.uniforms[l]={type:"m3",value:h.toArray()}:h&&h.isMatrix4?i.uniforms[l]={type:"m4",value:h.toArray()}:i.uniforms[l]={value:h}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const s={};for(const l in this.extensions)this.extensions[l]===!0&&(s[l]=!0);return Object.keys(s).length>0&&(i.extensions=s),i}}class Y0 extends ii{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new tn,this.projectionMatrix=new tn,this.projectionMatrixInverse=new tn,this.coordinateSystem=fa}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,i){super.updateWorldMatrix(e,i),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ka=new it,Jv=new xe,Zv=new xe;class pi extends Y0{constructor(e=50,i=1,s=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=s,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=ko*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Bo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ko*2*Math.atan(Math.tan(Bo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,i,s){ka.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ka.x,ka.y).multiplyScalar(-e/ka.z),ka.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),s.set(ka.x,ka.y).multiplyScalar(-e/ka.z)}getViewSize(e,i){return this.getViewBounds(e,Jv,Zv),i.subVectors(Zv,Jv)}setViewOffset(e,i,s,l,u,h){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=u,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(Bo*.5*this.fov)/this.zoom,s=2*i,l=this.aspect*s,u=-.5*l;const h=this.view;if(this.view!==null&&this.view.enabled){const p=h.fullWidth,m=h.fullHeight;u+=h.offsetX*l/p,i-=h.offsetY*s/m,l*=h.width/p,s*=h.height/m}const d=this.filmOffset;d!==0&&(u+=e*d/this.getFilmWidth()),this.projectionMatrix.makePerspective(u,u+l,i,i-s,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}const Sr=-90,Ar=1;class pM extends ii{constructor(e,i,s){super(),this.type="CubeCamera",this.renderTarget=s,this.coordinateSystem=null,this.activeMipmapLevel=0;const l=new pi(Sr,Ar,e,i);l.layers=this.layers,this.add(l);const u=new pi(Sr,Ar,e,i);u.layers=this.layers,this.add(u);const h=new pi(Sr,Ar,e,i);h.layers=this.layers,this.add(h);const d=new pi(Sr,Ar,e,i);d.layers=this.layers,this.add(d);const p=new pi(Sr,Ar,e,i);p.layers=this.layers,this.add(p);const m=new pi(Sr,Ar,e,i);m.layers=this.layers,this.add(m)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[s,l,u,h,d,p]=i;for(const m of i)this.remove(m);if(e===fa)s.up.set(0,1,0),s.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),u.up.set(0,0,-1),u.lookAt(0,1,0),h.up.set(0,0,1),h.lookAt(0,-1,0),d.up.set(0,1,0),d.lookAt(0,0,1),p.up.set(0,1,0),p.lookAt(0,0,-1);else if(e===Oc)s.up.set(0,-1,0),s.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),u.up.set(0,0,1),u.lookAt(0,1,0),h.up.set(0,0,-1),h.lookAt(0,-1,0),d.up.set(0,-1,0),d.lookAt(0,0,1),p.up.set(0,-1,0),p.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const m of i)this.add(m),m.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:s,activeMipmapLevel:l}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[u,h,d,p,m,v]=this.children,S=e.getRenderTarget(),A=e.getActiveCubeFace(),M=e.getActiveMipmapLevel(),R=e.xr.enabled;e.xr.enabled=!1;const D=s.texture.generateMipmaps;s.texture.generateMipmaps=!1,e.setRenderTarget(s,0,l),e.render(i,u),e.setRenderTarget(s,1,l),e.render(i,h),e.setRenderTarget(s,2,l),e.render(i,d),e.setRenderTarget(s,3,l),e.render(i,p),e.setRenderTarget(s,4,l),e.render(i,m),s.texture.generateMipmaps=D,e.setRenderTarget(s,5,l),e.render(i,v),e.setRenderTarget(S,A,M),e.xr.enabled=R,s.texture.needsPMREMUpdate=!0}}class Q0 extends Bn{constructor(e=[],i=Dr,s,l,u,h,d,p,m,v){super(e,i,s,l,u,h,d,p,m,v),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class mM extends ws{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const s={width:e,height:e,depth:1},l=[s,s,s,s,s,s];this.texture=new Q0(l),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const s={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},l=new jo(5,5,5),u=new Ii({name:"CubemapFromEquirect",uniforms:Lr(s.uniforms),vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,side:Wn,blending:Xa});u.uniforms.tEquirect.value=i;const h=new Ri(l,u),d=i.minFilter;return i.minFilter===qa&&(i.minFilter=Pi),new pM(1,10,this).update(e,h),i.minFilter=d,h.geometry.dispose(),h.material.dispose(),this}clear(e,i=!0,s=!0,l=!0){const u=e.getRenderTarget();for(let h=0;h<6;h++)e.setRenderTarget(this,h),e.clear(i,s,l);e.setRenderTarget(u)}}class yc extends ii{constructor(){super(),this.isGroup=!0,this.type="Group"}}const gM={type:"move"};class Th{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yc,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yc,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new it,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new it),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yc,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new it,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new it),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const s of e.hand.values())this._getHandJoint(i,s)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,s){let l=null,u=null,h=null;const d=this._targetRay,p=this._grip,m=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(m&&e.hand){h=!0;for(const D of e.hand.values()){const y=i.getJointPose(D,s),x=this._getHandJoint(m,D);y!==null&&(x.matrix.fromArray(y.transform.matrix),x.matrix.decompose(x.position,x.rotation,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=y.radius),x.visible=y!==null}const v=m.joints["index-finger-tip"],S=m.joints["thumb-tip"],A=v.position.distanceTo(S.position),M=.02,R=.005;m.inputState.pinching&&A>M+R?(m.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!m.inputState.pinching&&A<=M-R&&(m.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else p!==null&&e.gripSpace&&(u=i.getPose(e.gripSpace,s),u!==null&&(p.matrix.fromArray(u.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,u.linearVelocity?(p.hasLinearVelocity=!0,p.linearVelocity.copy(u.linearVelocity)):p.hasLinearVelocity=!1,u.angularVelocity?(p.hasAngularVelocity=!0,p.angularVelocity.copy(u.angularVelocity)):p.hasAngularVelocity=!1));d!==null&&(l=i.getPose(e.targetRaySpace,s),l===null&&u!==null&&(l=u),l!==null&&(d.matrix.fromArray(l.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,l.linearVelocity?(d.hasLinearVelocity=!0,d.linearVelocity.copy(l.linearVelocity)):d.hasLinearVelocity=!1,l.angularVelocity?(d.hasAngularVelocity=!0,d.angularVelocity.copy(l.angularVelocity)):d.hasAngularVelocity=!1,this.dispatchEvent(gM)))}return d!==null&&(d.visible=l!==null),p!==null&&(p.visible=u!==null),m!==null&&(m.visible=h!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const s=new yc;s.matrixAutoUpdate=!1,s.visible=!1,e.joints[i.jointName]=s,e.add(s)}return e.joints[i.jointName]}}class vM extends ii{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Fi,this.environmentIntensity=1,this.environmentRotation=new Fi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(i.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(i.object.backgroundIntensity=this.backgroundIntensity),i.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(i.object.environmentIntensity=this.environmentIntensity),i.object.environmentRotation=this.environmentRotation.toArray(),i}}const bh=new it,xM=new it,SM=new de;class ys{constructor(e=new it(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,s,l){return this.normal.set(e,i,s),this.constant=l,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,s){const l=bh.subVectors(s,i).cross(xM.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i){const s=e.delta(bh),l=this.normal.dot(s);if(l===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const u=-(e.start.dot(this.normal)+this.constant)/l;return u<0||u>1?null:i.copy(e.start).addScaledVector(s,u)}intersectsLine(e){const i=this.distanceToPoint(e.start),s=this.distanceToPoint(e.end);return i<0&&s>0||s<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const s=i||SM.getNormalMatrix(e),l=this.coplanarPoint(bh).applyMatrix4(e),u=this.normal.applyMatrix3(s).normalize();return this.constant=-l.dot(u),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const xs=new Ld,AM=new xe(.5,.5),Mc=new it;class J0{constructor(e=new ys,i=new ys,s=new ys,l=new ys,u=new ys,h=new ys){this.planes=[e,i,s,l,u,h]}set(e,i,s,l,u,h){const d=this.planes;return d[0].copy(e),d[1].copy(i),d[2].copy(s),d[3].copy(l),d[4].copy(u),d[5].copy(h),this}copy(e){const i=this.planes;for(let s=0;s<6;s++)i[s].copy(e.planes[s]);return this}setFromProjectionMatrix(e,i=fa){const s=this.planes,l=e.elements,u=l[0],h=l[1],d=l[2],p=l[3],m=l[4],v=l[5],S=l[6],A=l[7],M=l[8],R=l[9],D=l[10],y=l[11],x=l[12],G=l[13],P=l[14],L=l[15];if(s[0].setComponents(p-u,A-m,y-M,L-x).normalize(),s[1].setComponents(p+u,A+m,y+M,L+x).normalize(),s[2].setComponents(p+h,A+v,y+R,L+G).normalize(),s[3].setComponents(p-h,A-v,y-R,L-G).normalize(),s[4].setComponents(p-d,A-S,y-D,L-P).normalize(),i===fa)s[5].setComponents(p+d,A+S,y+D,L+P).normalize();else if(i===Oc)s[5].setComponents(d,S,D,P).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),xs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),xs.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(xs)}intersectsSprite(e){xs.center.set(0,0,0);const i=AM.distanceTo(e.center);return xs.radius=.7071067811865476+i,xs.applyMatrix4(e.matrixWorld),this.intersectsSphere(xs)}intersectsSphere(e){const i=this.planes,s=e.center,l=-e.radius;for(let u=0;u<6;u++)if(i[u].distanceToPoint(s)<l)return!1;return!0}intersectsBox(e){const i=this.planes;for(let s=0;s<6;s++){const l=i[s];if(Mc.x=l.normal.x>0?e.max.x:e.min.x,Mc.y=l.normal.y>0?e.max.y:e.min.y,Mc.z=l.normal.z>0?e.max.z:e.min.z,l.distanceToPoint(Mc)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let s=0;s<6;s++)if(i[s].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class yM extends Bn{constructor(e,i,s,l,u,h,d,p,m){super(e,i,s,l,u,h,d,p,m),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Z0 extends Bn{constructor(e,i,s=Rs,l,u,h,d=Ci,p=Ci,m,v=Ho,S=1){if(v!==Ho&&v!==Vo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const A={width:e,height:i,depth:S};super(A,l,u,h,d,p,v,s,m),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ud(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return this.compareFunction!==null&&(i.compareFunction=this.compareFunction),i}}class Wo extends Qa{constructor(e=1,i=1,s=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:s,heightSegments:l};const u=e/2,h=i/2,d=Math.floor(s),p=Math.floor(l),m=d+1,v=p+1,S=e/d,A=i/p,M=[],R=[],D=[],y=[];for(let x=0;x<v;x++){const G=x*A-h;for(let P=0;P<m;P++){const L=P*S-u;R.push(L,-G,0),D.push(0,0,1),y.push(P/d),y.push(1-x/p)}}for(let x=0;x<p;x++)for(let G=0;G<d;G++){const P=G+m*x,L=G+m*(x+1),j=G+1+m*(x+1),N=G+1+m*x;M.push(P,L,N),M.push(L,j,N)}this.setIndex(M),this.setAttribute("position",new Ka(R,3)),this.setAttribute("normal",new Ka(D,3)),this.setAttribute("uv",new Ka(y,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Wo(e.width,e.height,e.widthSegments,e.heightSegments)}}class MM extends Ic{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=my,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class EM extends Ic{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class TM extends Y0{constructor(e=-1,i=1,s=1,l=-1,u=.1,h=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=s,this.bottom=l,this.near=u,this.far=h,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,s,l,u,h){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=u,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),s=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let u=s-e,h=s+e,d=l+i,p=l-i;if(this.view!==null&&this.view.enabled){const m=(this.right-this.left)/this.view.fullWidth/this.zoom,v=(this.top-this.bottom)/this.view.fullHeight/this.zoom;u+=m*this.view.offsetX,h=u+m*this.view.width,d-=v*this.view.offsetY,p=d-v*this.view.height}this.projectionMatrix.makeOrthographic(u,h,d,p,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}class bM extends pi{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const _v=new tn;class RM{constructor(e,i,s=0,l=1/0){this.ray=new k0(e,i),this.near=s,this.far=l,this.camera=null,this.layers=new Nd,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,i){this.ray.set(e,i)}setFromCamera(e,i){i.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(i.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(i).sub(this.ray.origin).normalize(),this.camera=i):i.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(i.near+i.far)/(i.near-i.far)).unproject(i),this.ray.direction.set(0,0,-1).transformDirection(i.matrixWorld),this.camera=i):console.error("THREE.Raycaster: Unsupported camera type: "+i.type)}setFromXRController(e){return _v.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(_v),this}intersectObject(e,i=!0,s=[]){return vd(e,this,s,i),s.sort($v),s}intersectObjects(e,i=!0,s=[]){for(let l=0,u=e.length;l<u;l++)vd(e[l],this,s,i);return s.sort($v),s}}function $v(o,e){return o.distance-e.distance}function vd(o,e,i,s){let l=!0;if(o.layers.test(e.layers)&&o.raycast(e,i)===!1&&(l=!1),l===!0&&s===!0){const u=o.children;for(let h=0,d=u.length;h<d;h++)vd(u[h],e,i,!0)}}function t0(o,e,i,s){const l=CM(s);switch(i){case O0:return o*e;case B0:return o*e/l.components*l.byteLength;case Rd:return o*e/l.components*l.byteLength;case F0:return o*e*2/l.components*l.byteLength;case Cd:return o*e*2/l.components*l.byteLength;case P0:return o*e*3/l.components*l.byteLength;case bi:return o*e*4/l.components*l.byteLength;case wd:return o*e*4/l.components*l.byteLength;case Cc:case wc:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Dc:case Uc:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case Wh:case Yh:return Math.max(o,16)*Math.max(e,8)/4;case jh:case Kh:return Math.max(o,8)*Math.max(e,8)/2;case Qh:case Jh:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Zh:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case _h:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case $h:return Math.floor((o+4)/5)*Math.floor((e+3)/4)*16;case td:return Math.floor((o+4)/5)*Math.floor((e+4)/5)*16;case ed:return Math.floor((o+5)/6)*Math.floor((e+4)/5)*16;case nd:return Math.floor((o+5)/6)*Math.floor((e+5)/6)*16;case id:return Math.floor((o+7)/8)*Math.floor((e+4)/5)*16;case ad:return Math.floor((o+7)/8)*Math.floor((e+5)/6)*16;case sd:return Math.floor((o+7)/8)*Math.floor((e+7)/8)*16;case rd:return Math.floor((o+9)/10)*Math.floor((e+4)/5)*16;case od:return Math.floor((o+9)/10)*Math.floor((e+5)/6)*16;case ld:return Math.floor((o+9)/10)*Math.floor((e+7)/8)*16;case cd:return Math.floor((o+9)/10)*Math.floor((e+9)/10)*16;case ud:return Math.floor((o+11)/12)*Math.floor((e+9)/10)*16;case fd:return Math.floor((o+11)/12)*Math.floor((e+11)/12)*16;case Lc:case hd:case dd:return Math.ceil(o/4)*Math.ceil(e/4)*16;case I0:case pd:return Math.ceil(o/4)*Math.ceil(e/4)*8;case md:case gd:return Math.ceil(o/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function CM(o){switch(o){case da:case L0:return{byteLength:1,components:1};case Io:case N0:case qo:return{byteLength:2,components:1};case Td:case bd:return{byteLength:2,components:4};case Rs:case Ed:case ua:return{byteLength:4,components:1};case z0:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${o}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Md}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Md);function _0(){let o=null,e=!1,i=null,s=null;function l(u,h){i(u,h),s=o.requestAnimationFrame(l)}return{start:function(){e!==!0&&i!==null&&(s=o.requestAnimationFrame(l),e=!0)},stop:function(){o.cancelAnimationFrame(s),e=!1},setAnimationLoop:function(u){i=u},setContext:function(u){o=u}}}function wM(o){const e=new WeakMap;function i(d,p){const m=d.array,v=d.usage,S=m.byteLength,A=o.createBuffer();o.bindBuffer(p,A),o.bufferData(p,m,v),d.onUploadCallback();let M;if(m instanceof Float32Array)M=o.FLOAT;else if(typeof Float16Array<"u"&&m instanceof Float16Array)M=o.HALF_FLOAT;else if(m instanceof Uint16Array)d.isFloat16BufferAttribute?M=o.HALF_FLOAT:M=o.UNSIGNED_SHORT;else if(m instanceof Int16Array)M=o.SHORT;else if(m instanceof Uint32Array)M=o.UNSIGNED_INT;else if(m instanceof Int32Array)M=o.INT;else if(m instanceof Int8Array)M=o.BYTE;else if(m instanceof Uint8Array)M=o.UNSIGNED_BYTE;else if(m instanceof Uint8ClampedArray)M=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+m);return{buffer:A,type:M,bytesPerElement:m.BYTES_PER_ELEMENT,version:d.version,size:S}}function s(d,p,m){const v=p.array,S=p.updateRanges;if(o.bindBuffer(m,d),S.length===0)o.bufferSubData(m,0,v);else{S.sort((M,R)=>M.start-R.start);let A=0;for(let M=1;M<S.length;M++){const R=S[A],D=S[M];D.start<=R.start+R.count+1?R.count=Math.max(R.count,D.start+D.count-R.start):(++A,S[A]=D)}S.length=A+1;for(let M=0,R=S.length;M<R;M++){const D=S[M];o.bufferSubData(m,D.start*v.BYTES_PER_ELEMENT,v,D.start,D.count)}p.clearUpdateRanges()}p.onUploadCallback()}function l(d){return d.isInterleavedBufferAttribute&&(d=d.data),e.get(d)}function u(d){d.isInterleavedBufferAttribute&&(d=d.data);const p=e.get(d);p&&(o.deleteBuffer(p.buffer),e.delete(d))}function h(d,p){if(d.isInterleavedBufferAttribute&&(d=d.data),d.isGLBufferAttribute){const v=e.get(d);(!v||v.version<d.version)&&e.set(d,{buffer:d.buffer,type:d.type,bytesPerElement:d.elementSize,version:d.version});return}const m=e.get(d);if(m===void 0)e.set(d,i(d,p));else if(m.version<d.version){if(m.size!==d.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(m.buffer,d,p),m.version=d.version}}return{get:l,remove:u,update:h}}var DM=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,UM=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,LM=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,NM=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zM=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,OM=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,PM=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,BM=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,FM=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,IM=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,GM=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,HM=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,VM=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,kM=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,qM=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,XM=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,jM=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,WM=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,KM=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,YM=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,QM=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,JM=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ZM=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,_M=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,$M=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,tE=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,eE=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,nE=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,iE=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,aE=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sE="gl_FragColor = linearToOutputTexel( gl_FragColor );",rE=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,oE=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,lE=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cE=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,uE=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fE=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,hE=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,dE=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pE=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,mE=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gE=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,vE=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xE=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,SE=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,AE=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,yE=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,ME=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,EE=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,TE=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,bE=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,RE=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,CE=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,wE=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,DE=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,UE=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,LE=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,NE=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zE=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,OE=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,PE=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,BE=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,FE=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,IE=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,GE=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,HE=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,VE=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,kE=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,qE=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,XE=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,jE=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,WE=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,KE=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,YE=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,QE=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,JE=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ZE=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,_E=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$E=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tT=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,eT=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,nT=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,iT=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,aT=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sT=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rT=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,oT=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lT=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cT=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,uT=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,fT=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,hT=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,dT=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,pT=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mT=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gT=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vT=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,xT=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ST=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,AT=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,yT=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,MT=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ET=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,TT=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bT=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,RT=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,CT=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const wT=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,DT=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,UT=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,LT=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,NT=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zT=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,OT=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,PT=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,BT=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,FT=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,IT=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,GT=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,HT=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,VT=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kT=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,qT=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,XT=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jT=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,WT=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,KT=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,YT=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,QT=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,JT=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ZT=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_T=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,$T=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,e1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,i1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,a1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,s1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,r1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,o1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,me={alphahash_fragment:DM,alphahash_pars_fragment:UM,alphamap_fragment:LM,alphamap_pars_fragment:NM,alphatest_fragment:zM,alphatest_pars_fragment:OM,aomap_fragment:PM,aomap_pars_fragment:BM,batching_pars_vertex:FM,batching_vertex:IM,begin_vertex:GM,beginnormal_vertex:HM,bsdfs:VM,iridescence_fragment:kM,bumpmap_pars_fragment:qM,clipping_planes_fragment:XM,clipping_planes_pars_fragment:jM,clipping_planes_pars_vertex:WM,clipping_planes_vertex:KM,color_fragment:YM,color_pars_fragment:QM,color_pars_vertex:JM,color_vertex:ZM,common:_M,cube_uv_reflection_fragment:$M,defaultnormal_vertex:tE,displacementmap_pars_vertex:eE,displacementmap_vertex:nE,emissivemap_fragment:iE,emissivemap_pars_fragment:aE,colorspace_fragment:sE,colorspace_pars_fragment:rE,envmap_fragment:oE,envmap_common_pars_fragment:lE,envmap_pars_fragment:cE,envmap_pars_vertex:uE,envmap_physical_pars_fragment:yE,envmap_vertex:fE,fog_vertex:hE,fog_pars_vertex:dE,fog_fragment:pE,fog_pars_fragment:mE,gradientmap_pars_fragment:gE,lightmap_pars_fragment:vE,lights_lambert_fragment:xE,lights_lambert_pars_fragment:SE,lights_pars_begin:AE,lights_toon_fragment:ME,lights_toon_pars_fragment:EE,lights_phong_fragment:TE,lights_phong_pars_fragment:bE,lights_physical_fragment:RE,lights_physical_pars_fragment:CE,lights_fragment_begin:wE,lights_fragment_maps:DE,lights_fragment_end:UE,logdepthbuf_fragment:LE,logdepthbuf_pars_fragment:NE,logdepthbuf_pars_vertex:zE,logdepthbuf_vertex:OE,map_fragment:PE,map_pars_fragment:BE,map_particle_fragment:FE,map_particle_pars_fragment:IE,metalnessmap_fragment:GE,metalnessmap_pars_fragment:HE,morphinstance_vertex:VE,morphcolor_vertex:kE,morphnormal_vertex:qE,morphtarget_pars_vertex:XE,morphtarget_vertex:jE,normal_fragment_begin:WE,normal_fragment_maps:KE,normal_pars_fragment:YE,normal_pars_vertex:QE,normal_vertex:JE,normalmap_pars_fragment:ZE,clearcoat_normal_fragment_begin:_E,clearcoat_normal_fragment_maps:$E,clearcoat_pars_fragment:tT,iridescence_pars_fragment:eT,opaque_fragment:nT,packing:iT,premultiplied_alpha_fragment:aT,project_vertex:sT,dithering_fragment:rT,dithering_pars_fragment:oT,roughnessmap_fragment:lT,roughnessmap_pars_fragment:cT,shadowmap_pars_fragment:uT,shadowmap_pars_vertex:fT,shadowmap_vertex:hT,shadowmask_pars_fragment:dT,skinbase_vertex:pT,skinning_pars_vertex:mT,skinning_vertex:gT,skinnormal_vertex:vT,specularmap_fragment:xT,specularmap_pars_fragment:ST,tonemapping_fragment:AT,tonemapping_pars_fragment:yT,transmission_fragment:MT,transmission_pars_fragment:ET,uv_pars_fragment:TT,uv_pars_vertex:bT,uv_vertex:RT,worldpos_vertex:CT,background_vert:wT,background_frag:DT,backgroundCube_vert:UT,backgroundCube_frag:LT,cube_vert:NT,cube_frag:zT,depth_vert:OT,depth_frag:PT,distanceRGBA_vert:BT,distanceRGBA_frag:FT,equirect_vert:IT,equirect_frag:GT,linedashed_vert:HT,linedashed_frag:VT,meshbasic_vert:kT,meshbasic_frag:qT,meshlambert_vert:XT,meshlambert_frag:jT,meshmatcap_vert:WT,meshmatcap_frag:KT,meshnormal_vert:YT,meshnormal_frag:QT,meshphong_vert:JT,meshphong_frag:ZT,meshphysical_vert:_T,meshphysical_frag:$T,meshtoon_vert:t1,meshtoon_frag:e1,points_vert:n1,points_frag:i1,shadow_vert:a1,shadow_frag:s1,sprite_vert:r1,sprite_frag:o1},Pt={common:{diffuse:{value:new Fe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new de},alphaMap:{value:null},alphaMapTransform:{value:new de},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new de}},envmap:{envMap:{value:null},envMapRotation:{value:new de},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new de}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new de}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new de},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new de},normalScale:{value:new xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new de},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new de}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new de}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new de}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Fe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Fe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new de},alphaTest:{value:0},uvTransform:{value:new de}},sprite:{diffuse:{value:new Fe(16777215)},opacity:{value:1},center:{value:new xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new de},alphaMap:{value:null},alphaMapTransform:{value:new de},alphaTest:{value:0}}},zi={basic:{uniforms:Pn([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.fog]),vertexShader:me.meshbasic_vert,fragmentShader:me.meshbasic_frag},lambert:{uniforms:Pn([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new Fe(0)}}]),vertexShader:me.meshlambert_vert,fragmentShader:me.meshlambert_frag},phong:{uniforms:Pn([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new Fe(0)},specular:{value:new Fe(1118481)},shininess:{value:30}}]),vertexShader:me.meshphong_vert,fragmentShader:me.meshphong_frag},standard:{uniforms:Pn([Pt.common,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.roughnessmap,Pt.metalnessmap,Pt.fog,Pt.lights,{emissive:{value:new Fe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:me.meshphysical_vert,fragmentShader:me.meshphysical_frag},toon:{uniforms:Pn([Pt.common,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.gradientmap,Pt.fog,Pt.lights,{emissive:{value:new Fe(0)}}]),vertexShader:me.meshtoon_vert,fragmentShader:me.meshtoon_frag},matcap:{uniforms:Pn([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,{matcap:{value:null}}]),vertexShader:me.meshmatcap_vert,fragmentShader:me.meshmatcap_frag},points:{uniforms:Pn([Pt.points,Pt.fog]),vertexShader:me.points_vert,fragmentShader:me.points_frag},dashed:{uniforms:Pn([Pt.common,Pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:me.linedashed_vert,fragmentShader:me.linedashed_frag},depth:{uniforms:Pn([Pt.common,Pt.displacementmap]),vertexShader:me.depth_vert,fragmentShader:me.depth_frag},normal:{uniforms:Pn([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,{opacity:{value:1}}]),vertexShader:me.meshnormal_vert,fragmentShader:me.meshnormal_frag},sprite:{uniforms:Pn([Pt.sprite,Pt.fog]),vertexShader:me.sprite_vert,fragmentShader:me.sprite_frag},background:{uniforms:{uvTransform:{value:new de},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:me.background_vert,fragmentShader:me.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new de}},vertexShader:me.backgroundCube_vert,fragmentShader:me.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:me.cube_vert,fragmentShader:me.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:me.equirect_vert,fragmentShader:me.equirect_frag},distanceRGBA:{uniforms:Pn([Pt.common,Pt.displacementmap,{referencePosition:{value:new it},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:me.distanceRGBA_vert,fragmentShader:me.distanceRGBA_frag},shadow:{uniforms:Pn([Pt.lights,Pt.fog,{color:{value:new Fe(0)},opacity:{value:1}}]),vertexShader:me.shadow_vert,fragmentShader:me.shadow_frag}};zi.physical={uniforms:Pn([zi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new de},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new de},clearcoatNormalScale:{value:new xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new de},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new de},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new de},sheen:{value:0},sheenColor:{value:new Fe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new de},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new de},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new de},transmissionSamplerSize:{value:new xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new de},attenuationDistance:{value:0},attenuationColor:{value:new Fe(0)},specularColor:{value:new Fe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new de},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new de},anisotropyVector:{value:new xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new de}}]),vertexShader:me.meshphysical_vert,fragmentShader:me.meshphysical_frag};const Ec={r:0,b:0,g:0},Ss=new Fi,l1=new tn;function c1(o,e,i,s,l,u,h){const d=new Fe(0);let p=u===!0?0:1,m,v,S=null,A=0,M=null;function R(P){let L=P.isScene===!0?P.background:null;return L&&L.isTexture&&(L=(P.backgroundBlurriness>0?i:e).get(L)),L}function D(P){let L=!1;const j=R(P);j===null?x(d,p):j&&j.isColor&&(x(j,1),L=!0);const N=o.xr.getEnvironmentBlendMode();N==="additive"?s.buffers.color.setClear(0,0,0,1,h):N==="alpha-blend"&&s.buffers.color.setClear(0,0,0,0,h),(o.autoClear||L)&&(s.buffers.depth.setTest(!0),s.buffers.depth.setMask(!0),s.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function y(P,L){const j=R(L);j&&(j.isCubeTexture||j.mapping===Fc)?(v===void 0&&(v=new Ri(new jo(1,1,1),new Ii({name:"BackgroundCubeMaterial",uniforms:Lr(zi.backgroundCube.uniforms),vertexShader:zi.backgroundCube.vertexShader,fragmentShader:zi.backgroundCube.fragmentShader,side:Wn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),v.geometry.deleteAttribute("normal"),v.geometry.deleteAttribute("uv"),v.onBeforeRender=function(N,F,X){this.matrixWorld.copyPosition(X.matrixWorld)},Object.defineProperty(v.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),l.update(v)),Ss.copy(L.backgroundRotation),Ss.x*=-1,Ss.y*=-1,Ss.z*=-1,j.isCubeTexture&&j.isRenderTargetTexture===!1&&(Ss.y*=-1,Ss.z*=-1),v.material.uniforms.envMap.value=j,v.material.uniforms.flipEnvMap.value=j.isCubeTexture&&j.isRenderTargetTexture===!1?-1:1,v.material.uniforms.backgroundBlurriness.value=L.backgroundBlurriness,v.material.uniforms.backgroundIntensity.value=L.backgroundIntensity,v.material.uniforms.backgroundRotation.value.setFromMatrix4(l1.makeRotationFromEuler(Ss)),v.material.toneMapped=Ne.getTransfer(j.colorSpace)!==qe,(S!==j||A!==j.version||M!==o.toneMapping)&&(v.material.needsUpdate=!0,S=j,A=j.version,M=o.toneMapping),v.layers.enableAll(),P.unshift(v,v.geometry,v.material,0,0,null)):j&&j.isTexture&&(m===void 0&&(m=new Ri(new Wo(2,2),new Ii({name:"BackgroundMaterial",uniforms:Lr(zi.background.uniforms),vertexShader:zi.background.vertexShader,fragmentShader:zi.background.fragmentShader,side:Ya,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),m.geometry.deleteAttribute("normal"),Object.defineProperty(m.material,"map",{get:function(){return this.uniforms.t2D.value}}),l.update(m)),m.material.uniforms.t2D.value=j,m.material.uniforms.backgroundIntensity.value=L.backgroundIntensity,m.material.toneMapped=Ne.getTransfer(j.colorSpace)!==qe,j.matrixAutoUpdate===!0&&j.updateMatrix(),m.material.uniforms.uvTransform.value.copy(j.matrix),(S!==j||A!==j.version||M!==o.toneMapping)&&(m.material.needsUpdate=!0,S=j,A=j.version,M=o.toneMapping),m.layers.enableAll(),P.unshift(m,m.geometry,m.material,0,0,null))}function x(P,L){P.getRGB(Ec,K0(o)),s.buffers.color.setClear(Ec.r,Ec.g,Ec.b,L,h)}function G(){v!==void 0&&(v.geometry.dispose(),v.material.dispose(),v=void 0),m!==void 0&&(m.geometry.dispose(),m.material.dispose(),m=void 0)}return{getClearColor:function(){return d},setClearColor:function(P,L=1){d.set(P),p=L,x(d,p)},getClearAlpha:function(){return p},setClearAlpha:function(P){p=P,x(d,p)},render:D,addToRenderList:y,dispose:G}}function u1(o,e){const i=o.getParameter(o.MAX_VERTEX_ATTRIBS),s={},l=A(null);let u=l,h=!1;function d(w,V,ot,tt,lt){let vt=!1;const B=S(tt,ot,V);u!==B&&(u=B,m(u.object)),vt=M(w,tt,ot,lt),vt&&R(w,tt,ot,lt),lt!==null&&e.update(lt,o.ELEMENT_ARRAY_BUFFER),(vt||h)&&(h=!1,L(w,V,ot,tt),lt!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,e.get(lt).buffer))}function p(){return o.createVertexArray()}function m(w){return o.bindVertexArray(w)}function v(w){return o.deleteVertexArray(w)}function S(w,V,ot){const tt=ot.wireframe===!0;let lt=s[w.id];lt===void 0&&(lt={},s[w.id]=lt);let vt=lt[V.id];vt===void 0&&(vt={},lt[V.id]=vt);let B=vt[tt];return B===void 0&&(B=A(p()),vt[tt]=B),B}function A(w){const V=[],ot=[],tt=[];for(let lt=0;lt<i;lt++)V[lt]=0,ot[lt]=0,tt[lt]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:V,enabledAttributes:ot,attributeDivisors:tt,object:w,attributes:{},index:null}}function M(w,V,ot,tt){const lt=u.attributes,vt=V.attributes;let B=0;const J=ot.getAttributes();for(const W in J)if(J[W].location>=0){const Mt=lt[W];let z=vt[W];if(z===void 0&&(W==="instanceMatrix"&&w.instanceMatrix&&(z=w.instanceMatrix),W==="instanceColor"&&w.instanceColor&&(z=w.instanceColor)),Mt===void 0||Mt.attribute!==z||z&&Mt.data!==z.data)return!0;B++}return u.attributesNum!==B||u.index!==tt}function R(w,V,ot,tt){const lt={},vt=V.attributes;let B=0;const J=ot.getAttributes();for(const W in J)if(J[W].location>=0){let Mt=vt[W];Mt===void 0&&(W==="instanceMatrix"&&w.instanceMatrix&&(Mt=w.instanceMatrix),W==="instanceColor"&&w.instanceColor&&(Mt=w.instanceColor));const z={};z.attribute=Mt,Mt&&Mt.data&&(z.data=Mt.data),lt[W]=z,B++}u.attributes=lt,u.attributesNum=B,u.index=tt}function D(){const w=u.newAttributes;for(let V=0,ot=w.length;V<ot;V++)w[V]=0}function y(w){x(w,0)}function x(w,V){const ot=u.newAttributes,tt=u.enabledAttributes,lt=u.attributeDivisors;ot[w]=1,tt[w]===0&&(o.enableVertexAttribArray(w),tt[w]=1),lt[w]!==V&&(o.vertexAttribDivisor(w,V),lt[w]=V)}function G(){const w=u.newAttributes,V=u.enabledAttributes;for(let ot=0,tt=V.length;ot<tt;ot++)V[ot]!==w[ot]&&(o.disableVertexAttribArray(ot),V[ot]=0)}function P(w,V,ot,tt,lt,vt,B){B===!0?o.vertexAttribIPointer(w,V,ot,lt,vt):o.vertexAttribPointer(w,V,ot,tt,lt,vt)}function L(w,V,ot,tt){D();const lt=tt.attributes,vt=ot.getAttributes(),B=V.defaultAttributeValues;for(const J in vt){const W=vt[J];if(W.location>=0){let mt=lt[J];if(mt===void 0&&(J==="instanceMatrix"&&w.instanceMatrix&&(mt=w.instanceMatrix),J==="instanceColor"&&w.instanceColor&&(mt=w.instanceColor)),mt!==void 0){const Mt=mt.normalized,z=mt.itemSize,$=e.get(mt);if($===void 0)continue;const Et=$.buffer,Q=$.type,ft=$.bytesPerElement,Ct=Q===o.INT||Q===o.UNSIGNED_INT||mt.gpuType===Ed;if(mt.isInterleavedBufferAttribute){const Tt=mt.data,Bt=Tt.stride,Zt=mt.offset;if(Tt.isInstancedInterleavedBuffer){for(let _t=0;_t<W.locationSize;_t++)x(W.location+_t,Tt.meshPerAttribute);w.isInstancedMesh!==!0&&tt._maxInstanceCount===void 0&&(tt._maxInstanceCount=Tt.meshPerAttribute*Tt.count)}else for(let _t=0;_t<W.locationSize;_t++)y(W.location+_t);o.bindBuffer(o.ARRAY_BUFFER,Et);for(let _t=0;_t<W.locationSize;_t++)P(W.location+_t,z/W.locationSize,Q,Mt,Bt*ft,(Zt+z/W.locationSize*_t)*ft,Ct)}else{if(mt.isInstancedBufferAttribute){for(let Tt=0;Tt<W.locationSize;Tt++)x(W.location+Tt,mt.meshPerAttribute);w.isInstancedMesh!==!0&&tt._maxInstanceCount===void 0&&(tt._maxInstanceCount=mt.meshPerAttribute*mt.count)}else for(let Tt=0;Tt<W.locationSize;Tt++)y(W.location+Tt);o.bindBuffer(o.ARRAY_BUFFER,Et);for(let Tt=0;Tt<W.locationSize;Tt++)P(W.location+Tt,z/W.locationSize,Q,Mt,z*ft,z/W.locationSize*Tt*ft,Ct)}}else if(B!==void 0){const Mt=B[J];if(Mt!==void 0)switch(Mt.length){case 2:o.vertexAttrib2fv(W.location,Mt);break;case 3:o.vertexAttrib3fv(W.location,Mt);break;case 4:o.vertexAttrib4fv(W.location,Mt);break;default:o.vertexAttrib1fv(W.location,Mt)}}}}G()}function j(){X();for(const w in s){const V=s[w];for(const ot in V){const tt=V[ot];for(const lt in tt)v(tt[lt].object),delete tt[lt];delete V[ot]}delete s[w]}}function N(w){if(s[w.id]===void 0)return;const V=s[w.id];for(const ot in V){const tt=V[ot];for(const lt in tt)v(tt[lt].object),delete tt[lt];delete V[ot]}delete s[w.id]}function F(w){for(const V in s){const ot=s[V];if(ot[w.id]===void 0)continue;const tt=ot[w.id];for(const lt in tt)v(tt[lt].object),delete tt[lt];delete ot[w.id]}}function X(){U(),h=!0,u!==l&&(u=l,m(u.object))}function U(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:X,resetDefaultState:U,dispose:j,releaseStatesOfGeometry:N,releaseStatesOfProgram:F,initAttributes:D,enableAttribute:y,disableUnusedAttributes:G}}function f1(o,e,i){let s;function l(m){s=m}function u(m,v){o.drawArrays(s,m,v),i.update(v,s,1)}function h(m,v,S){S!==0&&(o.drawArraysInstanced(s,m,v,S),i.update(v,s,S))}function d(m,v,S){if(S===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(s,m,0,v,0,S);let M=0;for(let R=0;R<S;R++)M+=v[R];i.update(M,s,1)}function p(m,v,S,A){if(S===0)return;const M=e.get("WEBGL_multi_draw");if(M===null)for(let R=0;R<m.length;R++)h(m[R],v[R],A[R]);else{M.multiDrawArraysInstancedWEBGL(s,m,0,v,0,A,0,S);let R=0;for(let D=0;D<S;D++)R+=v[D]*A[D];i.update(R,s,1)}}this.setMode=l,this.render=u,this.renderInstances=h,this.renderMultiDraw=d,this.renderMultiDrawInstances=p}function h1(o,e,i,s){let l;function u(){if(l!==void 0)return l;if(e.has("EXT_texture_filter_anisotropic")===!0){const F=e.get("EXT_texture_filter_anisotropic");l=o.getParameter(F.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function h(F){return!(F!==bi&&s.convert(F)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function d(F){const X=F===qo&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(F!==da&&s.convert(F)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE)&&F!==ua&&!X)}function p(F){if(F==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";F="mediump"}return F==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let m=i.precision!==void 0?i.precision:"highp";const v=p(m);v!==m&&(console.warn("THREE.WebGLRenderer:",m,"not supported, using",v,"instead."),m=v);const S=i.logarithmicDepthBuffer===!0,A=i.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),M=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),R=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),D=o.getParameter(o.MAX_TEXTURE_SIZE),y=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),x=o.getParameter(o.MAX_VERTEX_ATTRIBS),G=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),P=o.getParameter(o.MAX_VARYING_VECTORS),L=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),j=R>0,N=o.getParameter(o.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:u,getMaxPrecision:p,textureFormatReadable:h,textureTypeReadable:d,precision:m,logarithmicDepthBuffer:S,reverseDepthBuffer:A,maxTextures:M,maxVertexTextures:R,maxTextureSize:D,maxCubemapSize:y,maxAttributes:x,maxVertexUniforms:G,maxVaryings:P,maxFragmentUniforms:L,vertexTextures:j,maxSamples:N}}function d1(o){const e=this;let i=null,s=0,l=!1,u=!1;const h=new ys,d=new de,p={value:null,needsUpdate:!1};this.uniform=p,this.numPlanes=0,this.numIntersection=0,this.init=function(S,A){const M=S.length!==0||A||s!==0||l;return l=A,s=S.length,M},this.beginShadows=function(){u=!0,v(null)},this.endShadows=function(){u=!1},this.setGlobalState=function(S,A){i=v(S,A,0)},this.setState=function(S,A,M){const R=S.clippingPlanes,D=S.clipIntersection,y=S.clipShadows,x=o.get(S);if(!l||R===null||R.length===0||u&&!y)u?v(null):m();else{const G=u?0:s,P=G*4;let L=x.clippingState||null;p.value=L,L=v(R,A,P,M);for(let j=0;j!==P;++j)L[j]=i[j];x.clippingState=L,this.numIntersection=D?this.numPlanes:0,this.numPlanes+=G}};function m(){p.value!==i&&(p.value=i,p.needsUpdate=s>0),e.numPlanes=s,e.numIntersection=0}function v(S,A,M,R){const D=S!==null?S.length:0;let y=null;if(D!==0){if(y=p.value,R!==!0||y===null){const x=M+D*4,G=A.matrixWorldInverse;d.getNormalMatrix(G),(y===null||y.length<x)&&(y=new Float32Array(x));for(let P=0,L=M;P!==D;++P,L+=4)h.copy(S[P]).applyMatrix4(G,d),h.normal.toArray(y,L),y[L+3]=h.constant}p.value=y,p.needsUpdate=!0}return e.numPlanes=D,e.numIntersection=0,y}}function p1(o){let e=new WeakMap;function i(h,d){return d===Vh?h.mapping=Dr:d===kh&&(h.mapping=Ur),h}function s(h){if(h&&h.isTexture){const d=h.mapping;if(d===Vh||d===kh)if(e.has(h)){const p=e.get(h).texture;return i(p,h.mapping)}else{const p=h.image;if(p&&p.height>0){const m=new mM(p.height);return m.fromEquirectangularTexture(o,h),e.set(h,m),h.addEventListener("dispose",l),i(m.texture,h.mapping)}else return null}}return h}function l(h){const d=h.target;d.removeEventListener("dispose",l);const p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){e=new WeakMap}return{get:s,dispose:u}}const Tr=4,e0=[.125,.215,.35,.446,.526,.582],Ts=20,Rh=new TM,n0=new Fe;let Ch=null,wh=0,Dh=0,Uh=!1;const Ms=(1+Math.sqrt(5))/2,yr=1/Ms,i0=[new it(-Ms,yr,0),new it(Ms,yr,0),new it(-yr,0,Ms),new it(yr,0,Ms),new it(0,Ms,-yr),new it(0,Ms,yr),new it(-1,1,-1),new it(1,1,-1),new it(-1,1,1),new it(1,1,1)],m1=new it;class a0{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,i=0,s=.1,l=100,u={}){const{size:h=256,position:d=m1}=u;Ch=this._renderer.getRenderTarget(),wh=this._renderer.getActiveCubeFace(),Dh=this._renderer.getActiveMipmapLevel(),Uh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(h);const p=this._allocateTargets();return p.depthBuffer=!0,this._sceneToCubeUV(e,s,l,p,d),i>0&&this._blur(p,0,0,i),this._applyPMREM(p),this._cleanup(p),p}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=o0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=r0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ch,wh,Dh),this._renderer.xr.enabled=Uh,e.scissorTest=!1,Tc(e,0,0,e.width,e.height)}_fromTexture(e,i){e.mapping===Dr||e.mapping===Ur?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ch=this._renderer.getRenderTarget(),wh=this._renderer.getActiveCubeFace(),Dh=this._renderer.getActiveMipmapLevel(),Uh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const s=i||this._allocateTargets();return this._textureToCubeUV(e,s),this._applyPMREM(s),this._cleanup(s),s}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),i=4*this._cubeSize,s={magFilter:Pi,minFilter:Pi,generateMipmaps:!1,type:qo,format:bi,colorSpace:Cs,depthBuffer:!1},l=s0(e,i,s);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==i){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=s0(e,i,s);const{_lodMax:u}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=g1(u)),this._blurMaterial=v1(u,e,i)}return l}_compileMaterial(e){const i=new Ri(this._lodPlanes[0],e);this._renderer.compile(i,Rh)}_sceneToCubeUV(e,i,s,l,u){const p=new pi(90,1,i,s),m=[1,-1,1,1,1,1],v=[1,1,1,-1,-1,-1],S=this._renderer,A=S.autoClear,M=S.toneMapping;S.getClearColor(n0),S.toneMapping=ja,S.autoClear=!1;const R=new X0({name:"PMREM.Background",side:Wn,depthWrite:!1,depthTest:!1}),D=new Ri(new jo,R);let y=!1;const x=e.background;x?x.isColor&&(R.color.copy(x),e.background=null,y=!0):(R.color.copy(n0),y=!0);for(let G=0;G<6;G++){const P=G%3;P===0?(p.up.set(0,m[G],0),p.position.set(u.x,u.y,u.z),p.lookAt(u.x+v[G],u.y,u.z)):P===1?(p.up.set(0,0,m[G]),p.position.set(u.x,u.y,u.z),p.lookAt(u.x,u.y+v[G],u.z)):(p.up.set(0,m[G],0),p.position.set(u.x,u.y,u.z),p.lookAt(u.x,u.y,u.z+v[G]));const L=this._cubeSize;Tc(l,P*L,G>2?L:0,L,L),S.setRenderTarget(l),y&&S.render(D,p),S.render(e,p)}D.geometry.dispose(),D.material.dispose(),S.toneMapping=M,S.autoClear=A,e.background=x}_textureToCubeUV(e,i){const s=this._renderer,l=e.mapping===Dr||e.mapping===Ur;l?(this._cubemapMaterial===null&&(this._cubemapMaterial=o0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=r0());const u=l?this._cubemapMaterial:this._equirectMaterial,h=new Ri(this._lodPlanes[0],u),d=u.uniforms;d.envMap.value=e;const p=this._cubeSize;Tc(i,0,0,3*p,2*p),s.setRenderTarget(i),s.render(h,Rh)}_applyPMREM(e){const i=this._renderer,s=i.autoClear;i.autoClear=!1;const l=this._lodPlanes.length;for(let u=1;u<l;u++){const h=Math.sqrt(this._sigmas[u]*this._sigmas[u]-this._sigmas[u-1]*this._sigmas[u-1]),d=i0[(l-u-1)%i0.length];this._blur(e,u-1,u,h,d)}i.autoClear=s}_blur(e,i,s,l,u){const h=this._pingPongRenderTarget;this._halfBlur(e,h,i,s,l,"latitudinal",u),this._halfBlur(h,e,s,s,l,"longitudinal",u)}_halfBlur(e,i,s,l,u,h,d){const p=this._renderer,m=this._blurMaterial;h!=="latitudinal"&&h!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const v=3,S=new Ri(this._lodPlanes[l],m),A=m.uniforms,M=this._sizeLods[s]-1,R=isFinite(u)?Math.PI/(2*M):2*Math.PI/(2*Ts-1),D=u/R,y=isFinite(u)?1+Math.floor(v*D):Ts;y>Ts&&console.warn(`sigmaRadians, ${u}, is too large and will clip, as it requested ${y} samples when the maximum is set to ${Ts}`);const x=[];let G=0;for(let F=0;F<Ts;++F){const X=F/D,U=Math.exp(-X*X/2);x.push(U),F===0?G+=U:F<y&&(G+=2*U)}for(let F=0;F<x.length;F++)x[F]=x[F]/G;A.envMap.value=e.texture,A.samples.value=y,A.weights.value=x,A.latitudinal.value=h==="latitudinal",d&&(A.poleAxis.value=d);const{_lodMax:P}=this;A.dTheta.value=R,A.mipInt.value=P-s;const L=this._sizeLods[l],j=3*L*(l>P-Tr?l-P+Tr:0),N=4*(this._cubeSize-L);Tc(i,j,N,3*L,2*L),p.setRenderTarget(i),p.render(S,Rh)}}function g1(o){const e=[],i=[],s=[];let l=o;const u=o-Tr+1+e0.length;for(let h=0;h<u;h++){const d=Math.pow(2,l);i.push(d);let p=1/d;h>o-Tr?p=e0[h-o+Tr-1]:h===0&&(p=0),s.push(p);const m=1/(d-2),v=-m,S=1+m,A=[v,v,S,v,S,S,v,v,S,S,v,S],M=6,R=6,D=3,y=2,x=1,G=new Float32Array(D*R*M),P=new Float32Array(y*R*M),L=new Float32Array(x*R*M);for(let N=0;N<M;N++){const F=N%3*2/3-1,X=N>2?0:-1,U=[F,X,0,F+2/3,X,0,F+2/3,X+1,0,F,X,0,F+2/3,X+1,0,F,X+1,0];G.set(U,D*R*N),P.set(A,y*R*N);const w=[N,N,N,N,N,N];L.set(w,x*R*N)}const j=new Qa;j.setAttribute("position",new Bi(G,D)),j.setAttribute("uv",new Bi(P,y)),j.setAttribute("faceIndex",new Bi(L,x)),e.push(j),l>Tr&&l--}return{lodPlanes:e,sizeLods:i,sigmas:s}}function s0(o,e,i){const s=new ws(o,e,i);return s.texture.mapping=Fc,s.texture.name="PMREM.cubeUv",s.scissorTest=!0,s}function Tc(o,e,i,s,l){o.viewport.set(e,i,s,l),o.scissor.set(e,i,s,l)}function v1(o,e,i){const s=new Float32Array(Ts),l=new it(0,1,0);return new Ii({name:"SphericalGaussianBlur",defines:{n:Ts,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/i,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:s},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:l}},vertexShader:zd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Xa,depthTest:!1,depthWrite:!1})}function r0(){return new Ii({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:zd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Xa,depthTest:!1,depthWrite:!1})}function o0(){return new Ii({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:zd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Xa,depthTest:!1,depthWrite:!1})}function zd(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function x1(o){let e=new WeakMap,i=null;function s(d){if(d&&d.isTexture){const p=d.mapping,m=p===Vh||p===kh,v=p===Dr||p===Ur;if(m||v){let S=e.get(d);const A=S!==void 0?S.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==A)return i===null&&(i=new a0(o)),S=m?i.fromEquirectangular(d,S):i.fromCubemap(d,S),S.texture.pmremVersion=d.pmremVersion,e.set(d,S),S.texture;if(S!==void 0)return S.texture;{const M=d.image;return m&&M&&M.height>0||v&&M&&l(M)?(i===null&&(i=new a0(o)),S=m?i.fromEquirectangular(d):i.fromCubemap(d),S.texture.pmremVersion=d.pmremVersion,e.set(d,S),d.addEventListener("dispose",u),S.texture):null}}}return d}function l(d){let p=0;const m=6;for(let v=0;v<m;v++)d[v]!==void 0&&p++;return p===m}function u(d){const p=d.target;p.removeEventListener("dispose",u);const m=e.get(p);m!==void 0&&(e.delete(p),m.dispose())}function h(){e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:h}}function S1(o){const e={};function i(s){if(e[s]!==void 0)return e[s];let l;switch(s){case"WEBGL_depth_texture":l=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":l=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":l=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":l=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:l=o.getExtension(s)}return e[s]=l,l}return{has:function(s){return i(s)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(s){const l=i(s);return l===null&&Rr("THREE.WebGLRenderer: "+s+" extension not supported."),l}}}function A1(o,e,i,s){const l={},u=new WeakMap;function h(S){const A=S.target;A.index!==null&&e.remove(A.index);for(const R in A.attributes)e.remove(A.attributes[R]);A.removeEventListener("dispose",h),delete l[A.id];const M=u.get(A);M&&(e.remove(M),u.delete(A)),s.releaseStatesOfGeometry(A),A.isInstancedBufferGeometry===!0&&delete A._maxInstanceCount,i.memory.geometries--}function d(S,A){return l[A.id]===!0||(A.addEventListener("dispose",h),l[A.id]=!0,i.memory.geometries++),A}function p(S){const A=S.attributes;for(const M in A)e.update(A[M],o.ARRAY_BUFFER)}function m(S){const A=[],M=S.index,R=S.attributes.position;let D=0;if(M!==null){const G=M.array;D=M.version;for(let P=0,L=G.length;P<L;P+=3){const j=G[P+0],N=G[P+1],F=G[P+2];A.push(j,N,N,F,F,j)}}else if(R!==void 0){const G=R.array;D=R.version;for(let P=0,L=G.length/3-1;P<L;P+=3){const j=P+0,N=P+1,F=P+2;A.push(j,N,N,F,F,j)}}else return;const y=new(H0(A)?W0:j0)(A,1);y.version=D;const x=u.get(S);x&&e.remove(x),u.set(S,y)}function v(S){const A=u.get(S);if(A){const M=S.index;M!==null&&A.version<M.version&&m(S)}else m(S);return u.get(S)}return{get:d,update:p,getWireframeAttribute:v}}function y1(o,e,i){let s;function l(A){s=A}let u,h;function d(A){u=A.type,h=A.bytesPerElement}function p(A,M){o.drawElements(s,M,u,A*h),i.update(M,s,1)}function m(A,M,R){R!==0&&(o.drawElementsInstanced(s,M,u,A*h,R),i.update(M,s,R))}function v(A,M,R){if(R===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(s,M,0,u,A,0,R);let y=0;for(let x=0;x<R;x++)y+=M[x];i.update(y,s,1)}function S(A,M,R,D){if(R===0)return;const y=e.get("WEBGL_multi_draw");if(y===null)for(let x=0;x<A.length;x++)m(A[x]/h,M[x],D[x]);else{y.multiDrawElementsInstancedWEBGL(s,M,0,u,A,0,D,0,R);let x=0;for(let G=0;G<R;G++)x+=M[G]*D[G];i.update(x,s,1)}}this.setMode=l,this.setIndex=d,this.render=p,this.renderInstances=m,this.renderMultiDraw=v,this.renderMultiDrawInstances=S}function M1(o){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function s(u,h,d){switch(i.calls++,h){case o.TRIANGLES:i.triangles+=d*(u/3);break;case o.LINES:i.lines+=d*(u/2);break;case o.LINE_STRIP:i.lines+=d*(u-1);break;case o.LINE_LOOP:i.lines+=d*u;break;case o.POINTS:i.points+=d*u;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",h);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:l,update:s}}function E1(o,e,i){const s=new WeakMap,l=new sn;function u(h,d,p){const m=h.morphTargetInfluences,v=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,S=v!==void 0?v.length:0;let A=s.get(d);if(A===void 0||A.count!==S){let U=function(){F.dispose(),s.delete(d),d.removeEventListener("dispose",U)};A!==void 0&&A.texture.dispose();const M=d.morphAttributes.position!==void 0,R=d.morphAttributes.normal!==void 0,D=d.morphAttributes.color!==void 0,y=d.morphAttributes.position||[],x=d.morphAttributes.normal||[],G=d.morphAttributes.color||[];let P=0;M===!0&&(P=1),R===!0&&(P=2),D===!0&&(P=3);let L=d.attributes.position.count*P,j=1;L>e.maxTextureSize&&(j=Math.ceil(L/e.maxTextureSize),L=e.maxTextureSize);const N=new Float32Array(L*j*4*S),F=new V0(N,L,j,S);F.type=ua,F.needsUpdate=!0;const X=P*4;for(let w=0;w<S;w++){const V=y[w],ot=x[w],tt=G[w],lt=L*j*4*w;for(let vt=0;vt<V.count;vt++){const B=vt*X;M===!0&&(l.fromBufferAttribute(V,vt),N[lt+B+0]=l.x,N[lt+B+1]=l.y,N[lt+B+2]=l.z,N[lt+B+3]=0),R===!0&&(l.fromBufferAttribute(ot,vt),N[lt+B+4]=l.x,N[lt+B+5]=l.y,N[lt+B+6]=l.z,N[lt+B+7]=0),D===!0&&(l.fromBufferAttribute(tt,vt),N[lt+B+8]=l.x,N[lt+B+9]=l.y,N[lt+B+10]=l.z,N[lt+B+11]=tt.itemSize===4?l.w:1)}}A={count:S,texture:F,size:new xe(L,j)},s.set(d,A),d.addEventListener("dispose",U)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)p.getUniforms().setValue(o,"morphTexture",h.morphTexture,i);else{let M=0;for(let D=0;D<m.length;D++)M+=m[D];const R=d.morphTargetsRelative?1:1-M;p.getUniforms().setValue(o,"morphTargetBaseInfluence",R),p.getUniforms().setValue(o,"morphTargetInfluences",m)}p.getUniforms().setValue(o,"morphTargetsTexture",A.texture,i),p.getUniforms().setValue(o,"morphTargetsTextureSize",A.size)}return{update:u}}function T1(o,e,i,s){let l=new WeakMap;function u(p){const m=s.render.frame,v=p.geometry,S=e.get(p,v);if(l.get(S)!==m&&(e.update(S),l.set(S,m)),p.isInstancedMesh&&(p.hasEventListener("dispose",d)===!1&&p.addEventListener("dispose",d),l.get(p)!==m&&(i.update(p.instanceMatrix,o.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,o.ARRAY_BUFFER),l.set(p,m))),p.isSkinnedMesh){const A=p.skeleton;l.get(A)!==m&&(A.update(),l.set(A,m))}return S}function h(){l=new WeakMap}function d(p){const m=p.target;m.removeEventListener("dispose",d),i.remove(m.instanceMatrix),m.instanceColor!==null&&i.remove(m.instanceColor)}return{update:u,dispose:h}}const $0=new Bn,l0=new Z0(1,1),tx=new V0,ex=new _y,nx=new Q0,c0=[],u0=[],f0=new Float32Array(16),h0=new Float32Array(9),d0=new Float32Array(4);function Or(o,e,i){const s=o[0];if(s<=0||s>0)return o;const l=e*i;let u=c0[l];if(u===void 0&&(u=new Float32Array(l),c0[l]=u),e!==0){s.toArray(u,0);for(let h=1,d=0;h!==e;++h)d+=i,o[h].toArray(u,d)}return u}function hn(o,e){if(o.length!==e.length)return!1;for(let i=0,s=o.length;i<s;i++)if(o[i]!==e[i])return!1;return!0}function dn(o,e){for(let i=0,s=e.length;i<s;i++)o[i]=e[i]}function Gc(o,e){let i=u0[e];i===void 0&&(i=new Int32Array(e),u0[e]=i);for(let s=0;s!==e;++s)i[s]=o.allocateTextureUnit();return i}function b1(o,e){const i=this.cache;i[0]!==e&&(o.uniform1f(this.addr,e),i[0]=e)}function R1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(hn(i,e))return;o.uniform2fv(this.addr,e),dn(i,e)}}function C1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(o.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(hn(i,e))return;o.uniform3fv(this.addr,e),dn(i,e)}}function w1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(hn(i,e))return;o.uniform4fv(this.addr,e),dn(i,e)}}function D1(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(hn(i,e))return;o.uniformMatrix2fv(this.addr,!1,e),dn(i,e)}else{if(hn(i,s))return;d0.set(s),o.uniformMatrix2fv(this.addr,!1,d0),dn(i,s)}}function U1(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(hn(i,e))return;o.uniformMatrix3fv(this.addr,!1,e),dn(i,e)}else{if(hn(i,s))return;h0.set(s),o.uniformMatrix3fv(this.addr,!1,h0),dn(i,s)}}function L1(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(hn(i,e))return;o.uniformMatrix4fv(this.addr,!1,e),dn(i,e)}else{if(hn(i,s))return;f0.set(s),o.uniformMatrix4fv(this.addr,!1,f0),dn(i,s)}}function N1(o,e){const i=this.cache;i[0]!==e&&(o.uniform1i(this.addr,e),i[0]=e)}function z1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(hn(i,e))return;o.uniform2iv(this.addr,e),dn(i,e)}}function O1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(hn(i,e))return;o.uniform3iv(this.addr,e),dn(i,e)}}function P1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(hn(i,e))return;o.uniform4iv(this.addr,e),dn(i,e)}}function B1(o,e){const i=this.cache;i[0]!==e&&(o.uniform1ui(this.addr,e),i[0]=e)}function F1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(hn(i,e))return;o.uniform2uiv(this.addr,e),dn(i,e)}}function I1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(hn(i,e))return;o.uniform3uiv(this.addr,e),dn(i,e)}}function G1(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(hn(i,e))return;o.uniform4uiv(this.addr,e),dn(i,e)}}function H1(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l);let u;this.type===o.SAMPLER_2D_SHADOW?(l0.compareFunction=G0,u=l0):u=$0,i.setTexture2D(e||u,l)}function V1(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture3D(e||ex,l)}function k1(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTextureCube(e||nx,l)}function q1(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture2DArray(e||tx,l)}function X1(o){switch(o){case 5126:return b1;case 35664:return R1;case 35665:return C1;case 35666:return w1;case 35674:return D1;case 35675:return U1;case 35676:return L1;case 5124:case 35670:return N1;case 35667:case 35671:return z1;case 35668:case 35672:return O1;case 35669:case 35673:return P1;case 5125:return B1;case 36294:return F1;case 36295:return I1;case 36296:return G1;case 35678:case 36198:case 36298:case 36306:case 35682:return H1;case 35679:case 36299:case 36307:return V1;case 35680:case 36300:case 36308:case 36293:return k1;case 36289:case 36303:case 36311:case 36292:return q1}}function j1(o,e){o.uniform1fv(this.addr,e)}function W1(o,e){const i=Or(e,this.size,2);o.uniform2fv(this.addr,i)}function K1(o,e){const i=Or(e,this.size,3);o.uniform3fv(this.addr,i)}function Y1(o,e){const i=Or(e,this.size,4);o.uniform4fv(this.addr,i)}function Q1(o,e){const i=Or(e,this.size,4);o.uniformMatrix2fv(this.addr,!1,i)}function J1(o,e){const i=Or(e,this.size,9);o.uniformMatrix3fv(this.addr,!1,i)}function Z1(o,e){const i=Or(e,this.size,16);o.uniformMatrix4fv(this.addr,!1,i)}function _1(o,e){o.uniform1iv(this.addr,e)}function $1(o,e){o.uniform2iv(this.addr,e)}function tb(o,e){o.uniform3iv(this.addr,e)}function eb(o,e){o.uniform4iv(this.addr,e)}function nb(o,e){o.uniform1uiv(this.addr,e)}function ib(o,e){o.uniform2uiv(this.addr,e)}function ab(o,e){o.uniform3uiv(this.addr,e)}function sb(o,e){o.uniform4uiv(this.addr,e)}function rb(o,e,i){const s=this.cache,l=e.length,u=Gc(i,l);hn(s,u)||(o.uniform1iv(this.addr,u),dn(s,u));for(let h=0;h!==l;++h)i.setTexture2D(e[h]||$0,u[h])}function ob(o,e,i){const s=this.cache,l=e.length,u=Gc(i,l);hn(s,u)||(o.uniform1iv(this.addr,u),dn(s,u));for(let h=0;h!==l;++h)i.setTexture3D(e[h]||ex,u[h])}function lb(o,e,i){const s=this.cache,l=e.length,u=Gc(i,l);hn(s,u)||(o.uniform1iv(this.addr,u),dn(s,u));for(let h=0;h!==l;++h)i.setTextureCube(e[h]||nx,u[h])}function cb(o,e,i){const s=this.cache,l=e.length,u=Gc(i,l);hn(s,u)||(o.uniform1iv(this.addr,u),dn(s,u));for(let h=0;h!==l;++h)i.setTexture2DArray(e[h]||tx,u[h])}function ub(o){switch(o){case 5126:return j1;case 35664:return W1;case 35665:return K1;case 35666:return Y1;case 35674:return Q1;case 35675:return J1;case 35676:return Z1;case 5124:case 35670:return _1;case 35667:case 35671:return $1;case 35668:case 35672:return tb;case 35669:case 35673:return eb;case 5125:return nb;case 36294:return ib;case 36295:return ab;case 36296:return sb;case 35678:case 36198:case 36298:case 36306:case 35682:return rb;case 35679:case 36299:case 36307:return ob;case 35680:case 36300:case 36308:case 36293:return lb;case 36289:case 36303:case 36311:case 36292:return cb}}class fb{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.setValue=X1(i.type)}}class hb{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=ub(i.type)}}class db{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,s){const l=this.seq;for(let u=0,h=l.length;u!==h;++u){const d=l[u];d.setValue(e,i[d.id],s)}}}const Lh=/(\w+)(\])?(\[|\.)?/g;function p0(o,e){o.seq.push(e),o.map[e.id]=e}function pb(o,e,i){const s=o.name,l=s.length;for(Lh.lastIndex=0;;){const u=Lh.exec(s),h=Lh.lastIndex;let d=u[1];const p=u[2]==="]",m=u[3];if(p&&(d=d|0),m===void 0||m==="["&&h+2===l){p0(i,m===void 0?new fb(d,o,e):new hb(d,o,e));break}else{let S=i.map[d];S===void 0&&(S=new db(d),p0(i,S)),i=S}}}class Nc{constructor(e,i){this.seq=[],this.map={};const s=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let l=0;l<s;++l){const u=e.getActiveUniform(i,l),h=e.getUniformLocation(i,u.name);pb(u,h,this)}}setValue(e,i,s,l){const u=this.map[i];u!==void 0&&u.setValue(e,s,l)}setOptional(e,i,s){const l=i[s];l!==void 0&&this.setValue(e,s,l)}static upload(e,i,s,l){for(let u=0,h=i.length;u!==h;++u){const d=i[u],p=s[d.id];p.needsUpdate!==!1&&d.setValue(e,p.value,l)}}static seqWithValue(e,i){const s=[];for(let l=0,u=e.length;l!==u;++l){const h=e[l];h.id in i&&s.push(h)}return s}}function m0(o,e,i){const s=o.createShader(e);return o.shaderSource(s,i),o.compileShader(s),s}const mb=37297;let gb=0;function vb(o,e){const i=o.split(`
`),s=[],l=Math.max(e-6,0),u=Math.min(e+6,i.length);for(let h=l;h<u;h++){const d=h+1;s.push(`${d===e?">":" "} ${d}: ${i[h]}`)}return s.join(`
`)}const g0=new de;function xb(o){Ne._getMatrix(g0,Ne.workingColorSpace,o);const e=`mat3( ${g0.elements.map(i=>i.toFixed(4))} )`;switch(Ne.getTransfer(o)){case zc:return[e,"LinearTransferOETF"];case qe:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",o),[e,"LinearTransferOETF"]}}function v0(o,e,i){const s=o.getShaderParameter(e,o.COMPILE_STATUS),l=o.getShaderInfoLog(e).trim();if(s&&l==="")return"";const u=/ERROR: 0:(\d+)/.exec(l);if(u){const h=parseInt(u[1]);return i.toUpperCase()+`

`+l+`

`+vb(o.getShaderSource(e),h)}else return l}function Sb(o,e){const i=xb(e);return[`vec4 ${o}( vec4 value ) {`,`	return ${i[1]}( vec4( value.rgb * ${i[0]}, value.a ) );`,"}"].join(`
`)}function Ab(o,e){let i;switch(e){case oy:i="Linear";break;case ly:i="Reinhard";break;case cy:i="Cineon";break;case uy:i="ACESFilmic";break;case hy:i="AgX";break;case dy:i="Neutral";break;case fy:i="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),i="Linear"}return"vec3 "+o+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const bc=new it;function yb(){Ne.getLuminanceCoefficients(bc);const o=bc.x.toFixed(4),e=bc.y.toFixed(4),i=bc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${e}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Mb(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Po).join(`
`)}function Eb(o){const e=[];for(const i in o){const s=o[i];s!==!1&&e.push("#define "+i+" "+s)}return e.join(`
`)}function Tb(o,e){const i={},s=o.getProgramParameter(e,o.ACTIVE_ATTRIBUTES);for(let l=0;l<s;l++){const u=o.getActiveAttrib(e,l),h=u.name;let d=1;u.type===o.FLOAT_MAT2&&(d=2),u.type===o.FLOAT_MAT3&&(d=3),u.type===o.FLOAT_MAT4&&(d=4),i[h]={type:u.type,location:o.getAttribLocation(e,h),locationSize:d}}return i}function Po(o){return o!==""}function x0(o,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function S0(o,e){return o.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const bb=/^[ \t]*#include +<([\w\d./]+)>/gm;function xd(o){return o.replace(bb,Cb)}const Rb=new Map;function Cb(o,e){let i=me[e];if(i===void 0){const s=Rb.get(e);if(s!==void 0)i=me[s],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,s);else throw new Error("Can not resolve #include <"+e+">")}return xd(i)}const wb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function A0(o){return o.replace(wb,Db)}function Db(o,e,i,s){let l="";for(let u=parseInt(e);u<parseInt(i);u++)l+=s.replace(/\[\s*i\s*\]/g,"[ "+u+" ]").replace(/UNROLLED_LOOP_INDEX/g,u);return l}function y0(o){let e=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?e+=`
#define HIGH_PRECISION`:o.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Ub(o){let e="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===w0?e="SHADOWMAP_TYPE_PCF":o.shadowMapType===HA?e="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===la&&(e="SHADOWMAP_TYPE_VSM"),e}function Lb(o){let e="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case Dr:case Ur:e="ENVMAP_TYPE_CUBE";break;case Fc:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Nb(o){let e="ENVMAP_MODE_REFLECTION";return o.envMap&&o.envMapMode===Ur&&(e="ENVMAP_MODE_REFRACTION"),e}function zb(o){let e="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case D0:e="ENVMAP_BLENDING_MULTIPLY";break;case sy:e="ENVMAP_BLENDING_MIX";break;case ry:e="ENVMAP_BLENDING_ADD";break}return e}function Ob(o){const e=o.envMapCubeUVHeight;if(e===null)return null;const i=Math.log2(e)-2,s=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,i),112)),texelHeight:s,maxMip:i}}function Pb(o,e,i,s){const l=o.getContext(),u=i.defines;let h=i.vertexShader,d=i.fragmentShader;const p=Ub(i),m=Lb(i),v=Nb(i),S=zb(i),A=Ob(i),M=Mb(i),R=Eb(u),D=l.createProgram();let y,x,G=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(y=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,R].filter(Po).join(`
`),y.length>0&&(y+=`
`),x=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,R].filter(Po).join(`
`),x.length>0&&(x+=`
`)):(y=[y0(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,R,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+v:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Po).join(`
`),x=[y0(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,R,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+m:"",i.envMap?"#define "+v:"",i.envMap?"#define "+S:"",A?"#define CUBEUV_TEXEL_WIDTH "+A.texelWidth:"",A?"#define CUBEUV_TEXEL_HEIGHT "+A.texelHeight:"",A?"#define CUBEUV_MAX_MIP "+A.maxMip+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor||i.batchingColor?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==ja?"#define TONE_MAPPING":"",i.toneMapping!==ja?me.tonemapping_pars_fragment:"",i.toneMapping!==ja?Ab("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",me.colorspace_pars_fragment,Sb("linearToOutputTexel",i.outputColorSpace),yb(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(Po).join(`
`)),h=xd(h),h=x0(h,i),h=S0(h,i),d=xd(d),d=x0(d,i),d=S0(d,i),h=A0(h),d=A0(d),i.isRawShaderMaterial!==!0&&(G=`#version 300 es
`,y=[M,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,x=["#define varying in",i.glslVersion===zv?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===zv?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const P=G+y+h,L=G+x+d,j=m0(l,l.VERTEX_SHADER,P),N=m0(l,l.FRAGMENT_SHADER,L);l.attachShader(D,j),l.attachShader(D,N),i.index0AttributeName!==void 0?l.bindAttribLocation(D,0,i.index0AttributeName):i.morphTargets===!0&&l.bindAttribLocation(D,0,"position"),l.linkProgram(D);function F(V){if(o.debug.checkShaderErrors){const ot=l.getProgramInfoLog(D).trim(),tt=l.getShaderInfoLog(j).trim(),lt=l.getShaderInfoLog(N).trim();let vt=!0,B=!0;if(l.getProgramParameter(D,l.LINK_STATUS)===!1)if(vt=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(l,D,j,N);else{const J=v0(l,j,"vertex"),W=v0(l,N,"fragment");console.error("THREE.WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(D,l.VALIDATE_STATUS)+`

Material Name: `+V.name+`
Material Type: `+V.type+`

Program Info Log: `+ot+`
`+J+`
`+W)}else ot!==""?console.warn("THREE.WebGLProgram: Program Info Log:",ot):(tt===""||lt==="")&&(B=!1);B&&(V.diagnostics={runnable:vt,programLog:ot,vertexShader:{log:tt,prefix:y},fragmentShader:{log:lt,prefix:x}})}l.deleteShader(j),l.deleteShader(N),X=new Nc(l,D),U=Tb(l,D)}let X;this.getUniforms=function(){return X===void 0&&F(this),X};let U;this.getAttributes=function(){return U===void 0&&F(this),U};let w=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=l.getProgramParameter(D,mb)),w},this.destroy=function(){s.releaseStatesOfProgram(this),l.deleteProgram(D),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=gb++,this.cacheKey=e,this.usedTimes=1,this.program=D,this.vertexShader=j,this.fragmentShader=N,this}let Bb=0;class Fb{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const i=e.vertexShader,s=e.fragmentShader,l=this._getShaderStage(i),u=this._getShaderStage(s),h=this._getShaderCacheForMaterial(e);return h.has(l)===!1&&(h.add(l),l.usedTimes++),h.has(u)===!1&&(h.add(u),u.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const s of i)s.usedTimes--,s.usedTimes===0&&this.shaderCache.delete(s.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let s=i.get(e);return s===void 0&&(s=new Set,i.set(e,s)),s}_getShaderStage(e){const i=this.shaderCache;let s=i.get(e);return s===void 0&&(s=new Ib(e),i.set(e,s)),s}}class Ib{constructor(e){this.id=Bb++,this.code=e,this.usedTimes=0}}function Gb(o,e,i,s,l,u,h){const d=new Nd,p=new Fb,m=new Set,v=[],S=l.logarithmicDepthBuffer,A=l.vertexTextures;let M=l.precision;const R={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function D(U){return m.add(U),U===0?"uv":`uv${U}`}function y(U,w,V,ot,tt){const lt=ot.fog,vt=tt.geometry,B=U.isMeshStandardMaterial?ot.environment:null,J=(U.isMeshStandardMaterial?i:e).get(U.envMap||B),W=J&&J.mapping===Fc?J.image.height:null,mt=R[U.type];U.precision!==null&&(M=l.getMaxPrecision(U.precision),M!==U.precision&&console.warn("THREE.WebGLProgram.getParameters:",U.precision,"not supported, using",M,"instead."));const Mt=vt.morphAttributes.position||vt.morphAttributes.normal||vt.morphAttributes.color,z=Mt!==void 0?Mt.length:0;let $=0;vt.morphAttributes.position!==void 0&&($=1),vt.morphAttributes.normal!==void 0&&($=2),vt.morphAttributes.color!==void 0&&($=3);let Et,Q,ft,Ct;if(mt){const we=zi[mt];Et=we.vertexShader,Q=we.fragmentShader}else Et=U.vertexShader,Q=U.fragmentShader,p.update(U),ft=p.getVertexShaderID(U),Ct=p.getFragmentShaderID(U);const Tt=o.getRenderTarget(),Bt=o.state.buffers.depth.getReversed(),Zt=tt.isInstancedMesh===!0,_t=tt.isBatchedMesh===!0,Se=!!U.map,ze=!!U.matcap,ce=!!J,C=!!U.aoMap,St=!!U.lightMap,Qt=!!U.bumpMap,fe=!!U.normalMap,Dt=!!U.displacementMap,ae=!!U.emissiveMap,jt=!!U.metalnessMap,se=!!U.roughnessMap,en=U.anisotropy>0,O=U.clearcoat>0,E=U.dispersion>0,et=U.iridescence>0,dt=U.sheen>0,At=U.transmission>0,ct=en&&!!U.anisotropyMap,Wt=O&&!!U.clearcoatMap,Lt=O&&!!U.clearcoatNormalMap,qt=O&&!!U.clearcoatRoughnessMap,Kt=et&&!!U.iridescenceMap,yt=et&&!!U.iridescenceThicknessMap,Ut=dt&&!!U.sheenColorMap,Yt=dt&&!!U.sheenRoughnessMap,kt=!!U.specularMap,Nt=!!U.specularColorMap,re=!!U.specularIntensityMap,k=At&&!!U.transmissionMap,zt=At&&!!U.thicknessMap,bt=!!U.gradientMap,Gt=!!U.alphaMap,Rt=U.alphaTest>0,gt=!!U.alphaHash,Ht=!!U.extensions;let oe=ja;U.toneMapped&&(Tt===null||Tt.isXRRenderTarget===!0)&&(oe=o.toneMapping);const Ie={shaderID:mt,shaderType:U.type,shaderName:U.name,vertexShader:Et,fragmentShader:Q,defines:U.defines,customVertexShaderID:ft,customFragmentShaderID:Ct,isRawShaderMaterial:U.isRawShaderMaterial===!0,glslVersion:U.glslVersion,precision:M,batching:_t,batchingColor:_t&&tt._colorsTexture!==null,instancing:Zt,instancingColor:Zt&&tt.instanceColor!==null,instancingMorph:Zt&&tt.morphTexture!==null,supportsVertexTextures:A,outputColorSpace:Tt===null?o.outputColorSpace:Tt.isXRRenderTarget===!0?Tt.texture.colorSpace:Cs,alphaToCoverage:!!U.alphaToCoverage,map:Se,matcap:ze,envMap:ce,envMapMode:ce&&J.mapping,envMapCubeUVHeight:W,aoMap:C,lightMap:St,bumpMap:Qt,normalMap:fe,displacementMap:A&&Dt,emissiveMap:ae,normalMapObjectSpace:fe&&U.normalMapType===xy,normalMapTangentSpace:fe&&U.normalMapType===vy,metalnessMap:jt,roughnessMap:se,anisotropy:en,anisotropyMap:ct,clearcoat:O,clearcoatMap:Wt,clearcoatNormalMap:Lt,clearcoatRoughnessMap:qt,dispersion:E,iridescence:et,iridescenceMap:Kt,iridescenceThicknessMap:yt,sheen:dt,sheenColorMap:Ut,sheenRoughnessMap:Yt,specularMap:kt,specularColorMap:Nt,specularIntensityMap:re,transmission:At,transmissionMap:k,thicknessMap:zt,gradientMap:bt,opaque:U.transparent===!1&&U.blending===br&&U.alphaToCoverage===!1,alphaMap:Gt,alphaTest:Rt,alphaHash:gt,combine:U.combine,mapUv:Se&&D(U.map.channel),aoMapUv:C&&D(U.aoMap.channel),lightMapUv:St&&D(U.lightMap.channel),bumpMapUv:Qt&&D(U.bumpMap.channel),normalMapUv:fe&&D(U.normalMap.channel),displacementMapUv:Dt&&D(U.displacementMap.channel),emissiveMapUv:ae&&D(U.emissiveMap.channel),metalnessMapUv:jt&&D(U.metalnessMap.channel),roughnessMapUv:se&&D(U.roughnessMap.channel),anisotropyMapUv:ct&&D(U.anisotropyMap.channel),clearcoatMapUv:Wt&&D(U.clearcoatMap.channel),clearcoatNormalMapUv:Lt&&D(U.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:qt&&D(U.clearcoatRoughnessMap.channel),iridescenceMapUv:Kt&&D(U.iridescenceMap.channel),iridescenceThicknessMapUv:yt&&D(U.iridescenceThicknessMap.channel),sheenColorMapUv:Ut&&D(U.sheenColorMap.channel),sheenRoughnessMapUv:Yt&&D(U.sheenRoughnessMap.channel),specularMapUv:kt&&D(U.specularMap.channel),specularColorMapUv:Nt&&D(U.specularColorMap.channel),specularIntensityMapUv:re&&D(U.specularIntensityMap.channel),transmissionMapUv:k&&D(U.transmissionMap.channel),thicknessMapUv:zt&&D(U.thicknessMap.channel),alphaMapUv:Gt&&D(U.alphaMap.channel),vertexTangents:!!vt.attributes.tangent&&(fe||en),vertexColors:U.vertexColors,vertexAlphas:U.vertexColors===!0&&!!vt.attributes.color&&vt.attributes.color.itemSize===4,pointsUvs:tt.isPoints===!0&&!!vt.attributes.uv&&(Se||Gt),fog:!!lt,useFog:U.fog===!0,fogExp2:!!lt&&lt.isFogExp2,flatShading:U.flatShading===!0&&U.wireframe===!1,sizeAttenuation:U.sizeAttenuation===!0,logarithmicDepthBuffer:S,reverseDepthBuffer:Bt,skinning:tt.isSkinnedMesh===!0,morphTargets:vt.morphAttributes.position!==void 0,morphNormals:vt.morphAttributes.normal!==void 0,morphColors:vt.morphAttributes.color!==void 0,morphTargetsCount:z,morphTextureStride:$,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:h.numPlanes,numClipIntersection:h.numIntersection,dithering:U.dithering,shadowMapEnabled:o.shadowMap.enabled&&V.length>0,shadowMapType:o.shadowMap.type,toneMapping:oe,decodeVideoTexture:Se&&U.map.isVideoTexture===!0&&Ne.getTransfer(U.map.colorSpace)===qe,decodeVideoTextureEmissive:ae&&U.emissiveMap.isVideoTexture===!0&&Ne.getTransfer(U.emissiveMap.colorSpace)===qe,premultipliedAlpha:U.premultipliedAlpha,doubleSided:U.side===Oi,flipSided:U.side===Wn,useDepthPacking:U.depthPacking>=0,depthPacking:U.depthPacking||0,index0AttributeName:U.index0AttributeName,extensionClipCullDistance:Ht&&U.extensions.clipCullDistance===!0&&s.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&U.extensions.multiDraw===!0||_t)&&s.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:s.has("KHR_parallel_shader_compile"),customProgramCacheKey:U.customProgramCacheKey()};return Ie.vertexUv1s=m.has(1),Ie.vertexUv2s=m.has(2),Ie.vertexUv3s=m.has(3),m.clear(),Ie}function x(U){const w=[];if(U.shaderID?w.push(U.shaderID):(w.push(U.customVertexShaderID),w.push(U.customFragmentShaderID)),U.defines!==void 0)for(const V in U.defines)w.push(V),w.push(U.defines[V]);return U.isRawShaderMaterial===!1&&(G(w,U),P(w,U),w.push(o.outputColorSpace)),w.push(U.customProgramCacheKey),w.join()}function G(U,w){U.push(w.precision),U.push(w.outputColorSpace),U.push(w.envMapMode),U.push(w.envMapCubeUVHeight),U.push(w.mapUv),U.push(w.alphaMapUv),U.push(w.lightMapUv),U.push(w.aoMapUv),U.push(w.bumpMapUv),U.push(w.normalMapUv),U.push(w.displacementMapUv),U.push(w.emissiveMapUv),U.push(w.metalnessMapUv),U.push(w.roughnessMapUv),U.push(w.anisotropyMapUv),U.push(w.clearcoatMapUv),U.push(w.clearcoatNormalMapUv),U.push(w.clearcoatRoughnessMapUv),U.push(w.iridescenceMapUv),U.push(w.iridescenceThicknessMapUv),U.push(w.sheenColorMapUv),U.push(w.sheenRoughnessMapUv),U.push(w.specularMapUv),U.push(w.specularColorMapUv),U.push(w.specularIntensityMapUv),U.push(w.transmissionMapUv),U.push(w.thicknessMapUv),U.push(w.combine),U.push(w.fogExp2),U.push(w.sizeAttenuation),U.push(w.morphTargetsCount),U.push(w.morphAttributeCount),U.push(w.numDirLights),U.push(w.numPointLights),U.push(w.numSpotLights),U.push(w.numSpotLightMaps),U.push(w.numHemiLights),U.push(w.numRectAreaLights),U.push(w.numDirLightShadows),U.push(w.numPointLightShadows),U.push(w.numSpotLightShadows),U.push(w.numSpotLightShadowsWithMaps),U.push(w.numLightProbes),U.push(w.shadowMapType),U.push(w.toneMapping),U.push(w.numClippingPlanes),U.push(w.numClipIntersection),U.push(w.depthPacking)}function P(U,w){d.disableAll(),w.supportsVertexTextures&&d.enable(0),w.instancing&&d.enable(1),w.instancingColor&&d.enable(2),w.instancingMorph&&d.enable(3),w.matcap&&d.enable(4),w.envMap&&d.enable(5),w.normalMapObjectSpace&&d.enable(6),w.normalMapTangentSpace&&d.enable(7),w.clearcoat&&d.enable(8),w.iridescence&&d.enable(9),w.alphaTest&&d.enable(10),w.vertexColors&&d.enable(11),w.vertexAlphas&&d.enable(12),w.vertexUv1s&&d.enable(13),w.vertexUv2s&&d.enable(14),w.vertexUv3s&&d.enable(15),w.vertexTangents&&d.enable(16),w.anisotropy&&d.enable(17),w.alphaHash&&d.enable(18),w.batching&&d.enable(19),w.dispersion&&d.enable(20),w.batchingColor&&d.enable(21),w.gradientMap&&d.enable(22),U.push(d.mask),d.disableAll(),w.fog&&d.enable(0),w.useFog&&d.enable(1),w.flatShading&&d.enable(2),w.logarithmicDepthBuffer&&d.enable(3),w.reverseDepthBuffer&&d.enable(4),w.skinning&&d.enable(5),w.morphTargets&&d.enable(6),w.morphNormals&&d.enable(7),w.morphColors&&d.enable(8),w.premultipliedAlpha&&d.enable(9),w.shadowMapEnabled&&d.enable(10),w.doubleSided&&d.enable(11),w.flipSided&&d.enable(12),w.useDepthPacking&&d.enable(13),w.dithering&&d.enable(14),w.transmission&&d.enable(15),w.sheen&&d.enable(16),w.opaque&&d.enable(17),w.pointsUvs&&d.enable(18),w.decodeVideoTexture&&d.enable(19),w.decodeVideoTextureEmissive&&d.enable(20),w.alphaToCoverage&&d.enable(21),U.push(d.mask)}function L(U){const w=R[U.type];let V;if(w){const ot=zi[w];V=fM.clone(ot.uniforms)}else V=U.uniforms;return V}function j(U,w){let V;for(let ot=0,tt=v.length;ot<tt;ot++){const lt=v[ot];if(lt.cacheKey===w){V=lt,++V.usedTimes;break}}return V===void 0&&(V=new Pb(o,w,U,u),v.push(V)),V}function N(U){if(--U.usedTimes===0){const w=v.indexOf(U);v[w]=v[v.length-1],v.pop(),U.destroy()}}function F(U){p.remove(U)}function X(){p.dispose()}return{getParameters:y,getProgramCacheKey:x,getUniforms:L,acquireProgram:j,releaseProgram:N,releaseShaderCache:F,programs:v,dispose:X}}function Hb(){let o=new WeakMap;function e(h){return o.has(h)}function i(h){let d=o.get(h);return d===void 0&&(d={},o.set(h,d)),d}function s(h){o.delete(h)}function l(h,d,p){o.get(h)[d]=p}function u(){o=new WeakMap}return{has:e,get:i,remove:s,update:l,dispose:u}}function Vb(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.material.id!==e.material.id?o.material.id-e.material.id:o.z!==e.z?o.z-e.z:o.id-e.id}function M0(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.z!==e.z?e.z-o.z:o.id-e.id}function E0(){const o=[];let e=0;const i=[],s=[],l=[];function u(){e=0,i.length=0,s.length=0,l.length=0}function h(S,A,M,R,D,y){let x=o[e];return x===void 0?(x={id:S.id,object:S,geometry:A,material:M,groupOrder:R,renderOrder:S.renderOrder,z:D,group:y},o[e]=x):(x.id=S.id,x.object=S,x.geometry=A,x.material=M,x.groupOrder=R,x.renderOrder=S.renderOrder,x.z=D,x.group=y),e++,x}function d(S,A,M,R,D,y){const x=h(S,A,M,R,D,y);M.transmission>0?s.push(x):M.transparent===!0?l.push(x):i.push(x)}function p(S,A,M,R,D,y){const x=h(S,A,M,R,D,y);M.transmission>0?s.unshift(x):M.transparent===!0?l.unshift(x):i.unshift(x)}function m(S,A){i.length>1&&i.sort(S||Vb),s.length>1&&s.sort(A||M0),l.length>1&&l.sort(A||M0)}function v(){for(let S=e,A=o.length;S<A;S++){const M=o[S];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:i,transmissive:s,transparent:l,init:u,push:d,unshift:p,finish:v,sort:m}}function kb(){let o=new WeakMap;function e(s,l){const u=o.get(s);let h;return u===void 0?(h=new E0,o.set(s,[h])):l>=u.length?(h=new E0,u.push(h)):h=u[l],h}function i(){o=new WeakMap}return{get:e,dispose:i}}function qb(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"DirectionalLight":i={direction:new it,color:new Fe};break;case"SpotLight":i={position:new it,direction:new it,color:new Fe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new it,color:new Fe,distance:0,decay:0};break;case"HemisphereLight":i={direction:new it,skyColor:new Fe,groundColor:new Fe};break;case"RectAreaLight":i={color:new Fe,position:new it,halfWidth:new it,halfHeight:new it};break}return o[e.id]=i,i}}}function Xb(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[e.id]=i,i}}}let jb=0;function Wb(o,e){return(e.castShadow?2:0)-(o.castShadow?2:0)+(e.map?1:0)-(o.map?1:0)}function Kb(o){const e=new qb,i=Xb(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let m=0;m<9;m++)s.probe.push(new it);const l=new it,u=new tn,h=new tn;function d(m){let v=0,S=0,A=0;for(let U=0;U<9;U++)s.probe[U].set(0,0,0);let M=0,R=0,D=0,y=0,x=0,G=0,P=0,L=0,j=0,N=0,F=0;m.sort(Wb);for(let U=0,w=m.length;U<w;U++){const V=m[U],ot=V.color,tt=V.intensity,lt=V.distance,vt=V.shadow&&V.shadow.map?V.shadow.map.texture:null;if(V.isAmbientLight)v+=ot.r*tt,S+=ot.g*tt,A+=ot.b*tt;else if(V.isLightProbe){for(let B=0;B<9;B++)s.probe[B].addScaledVector(V.sh.coefficients[B],tt);F++}else if(V.isDirectionalLight){const B=e.get(V);if(B.color.copy(V.color).multiplyScalar(V.intensity),V.castShadow){const J=V.shadow,W=i.get(V);W.shadowIntensity=J.intensity,W.shadowBias=J.bias,W.shadowNormalBias=J.normalBias,W.shadowRadius=J.radius,W.shadowMapSize=J.mapSize,s.directionalShadow[M]=W,s.directionalShadowMap[M]=vt,s.directionalShadowMatrix[M]=V.shadow.matrix,G++}s.directional[M]=B,M++}else if(V.isSpotLight){const B=e.get(V);B.position.setFromMatrixPosition(V.matrixWorld),B.color.copy(ot).multiplyScalar(tt),B.distance=lt,B.coneCos=Math.cos(V.angle),B.penumbraCos=Math.cos(V.angle*(1-V.penumbra)),B.decay=V.decay,s.spot[D]=B;const J=V.shadow;if(V.map&&(s.spotLightMap[j]=V.map,j++,J.updateMatrices(V),V.castShadow&&N++),s.spotLightMatrix[D]=J.matrix,V.castShadow){const W=i.get(V);W.shadowIntensity=J.intensity,W.shadowBias=J.bias,W.shadowNormalBias=J.normalBias,W.shadowRadius=J.radius,W.shadowMapSize=J.mapSize,s.spotShadow[D]=W,s.spotShadowMap[D]=vt,L++}D++}else if(V.isRectAreaLight){const B=e.get(V);B.color.copy(ot).multiplyScalar(tt),B.halfWidth.set(V.width*.5,0,0),B.halfHeight.set(0,V.height*.5,0),s.rectArea[y]=B,y++}else if(V.isPointLight){const B=e.get(V);if(B.color.copy(V.color).multiplyScalar(V.intensity),B.distance=V.distance,B.decay=V.decay,V.castShadow){const J=V.shadow,W=i.get(V);W.shadowIntensity=J.intensity,W.shadowBias=J.bias,W.shadowNormalBias=J.normalBias,W.shadowRadius=J.radius,W.shadowMapSize=J.mapSize,W.shadowCameraNear=J.camera.near,W.shadowCameraFar=J.camera.far,s.pointShadow[R]=W,s.pointShadowMap[R]=vt,s.pointShadowMatrix[R]=V.shadow.matrix,P++}s.point[R]=B,R++}else if(V.isHemisphereLight){const B=e.get(V);B.skyColor.copy(V.color).multiplyScalar(tt),B.groundColor.copy(V.groundColor).multiplyScalar(tt),s.hemi[x]=B,x++}}y>0&&(o.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Pt.LTC_FLOAT_1,s.rectAreaLTC2=Pt.LTC_FLOAT_2):(s.rectAreaLTC1=Pt.LTC_HALF_1,s.rectAreaLTC2=Pt.LTC_HALF_2)),s.ambient[0]=v,s.ambient[1]=S,s.ambient[2]=A;const X=s.hash;(X.directionalLength!==M||X.pointLength!==R||X.spotLength!==D||X.rectAreaLength!==y||X.hemiLength!==x||X.numDirectionalShadows!==G||X.numPointShadows!==P||X.numSpotShadows!==L||X.numSpotMaps!==j||X.numLightProbes!==F)&&(s.directional.length=M,s.spot.length=D,s.rectArea.length=y,s.point.length=R,s.hemi.length=x,s.directionalShadow.length=G,s.directionalShadowMap.length=G,s.pointShadow.length=P,s.pointShadowMap.length=P,s.spotShadow.length=L,s.spotShadowMap.length=L,s.directionalShadowMatrix.length=G,s.pointShadowMatrix.length=P,s.spotLightMatrix.length=L+j-N,s.spotLightMap.length=j,s.numSpotLightShadowsWithMaps=N,s.numLightProbes=F,X.directionalLength=M,X.pointLength=R,X.spotLength=D,X.rectAreaLength=y,X.hemiLength=x,X.numDirectionalShadows=G,X.numPointShadows=P,X.numSpotShadows=L,X.numSpotMaps=j,X.numLightProbes=F,s.version=jb++)}function p(m,v){let S=0,A=0,M=0,R=0,D=0;const y=v.matrixWorldInverse;for(let x=0,G=m.length;x<G;x++){const P=m[x];if(P.isDirectionalLight){const L=s.directional[S];L.direction.setFromMatrixPosition(P.matrixWorld),l.setFromMatrixPosition(P.target.matrixWorld),L.direction.sub(l),L.direction.transformDirection(y),S++}else if(P.isSpotLight){const L=s.spot[M];L.position.setFromMatrixPosition(P.matrixWorld),L.position.applyMatrix4(y),L.direction.setFromMatrixPosition(P.matrixWorld),l.setFromMatrixPosition(P.target.matrixWorld),L.direction.sub(l),L.direction.transformDirection(y),M++}else if(P.isRectAreaLight){const L=s.rectArea[R];L.position.setFromMatrixPosition(P.matrixWorld),L.position.applyMatrix4(y),h.identity(),u.copy(P.matrixWorld),u.premultiply(y),h.extractRotation(u),L.halfWidth.set(P.width*.5,0,0),L.halfHeight.set(0,P.height*.5,0),L.halfWidth.applyMatrix4(h),L.halfHeight.applyMatrix4(h),R++}else if(P.isPointLight){const L=s.point[A];L.position.setFromMatrixPosition(P.matrixWorld),L.position.applyMatrix4(y),A++}else if(P.isHemisphereLight){const L=s.hemi[D];L.direction.setFromMatrixPosition(P.matrixWorld),L.direction.transformDirection(y),D++}}}return{setup:d,setupView:p,state:s}}function T0(o){const e=new Kb(o),i=[],s=[];function l(v){m.camera=v,i.length=0,s.length=0}function u(v){i.push(v)}function h(v){s.push(v)}function d(){e.setup(i)}function p(v){e.setupView(i,v)}const m={lightsArray:i,shadowsArray:s,camera:null,lights:e,transmissionRenderTarget:{}};return{init:l,state:m,setupLights:d,setupLightsView:p,pushLight:u,pushShadow:h}}function Yb(o){let e=new WeakMap;function i(l,u=0){const h=e.get(l);let d;return h===void 0?(d=new T0(o),e.set(l,[d])):u>=h.length?(d=new T0(o),h.push(d)):d=h[u],d}function s(){e=new WeakMap}return{get:i,dispose:s}}const Qb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Zb(o,e,i){let s=new J0;const l=new xe,u=new xe,h=new sn,d=new MM({depthPacking:gy}),p=new EM,m={},v=i.maxTextureSize,S={[Ya]:Wn,[Wn]:Ya,[Oi]:Oi},A=new Ii({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xe},radius:{value:4}},vertexShader:Qb,fragmentShader:Jb}),M=A.clone();M.defines.HORIZONTAL_PASS=1;const R=new Qa;R.setAttribute("position",new Bi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const D=new Ri(R,A),y=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=w0;let x=this.type;this.render=function(N,F,X){if(y.enabled===!1||y.autoUpdate===!1&&y.needsUpdate===!1||N.length===0)return;const U=o.getRenderTarget(),w=o.getActiveCubeFace(),V=o.getActiveMipmapLevel(),ot=o.state;ot.setBlending(Xa),ot.buffers.color.setClear(1,1,1,1),ot.buffers.depth.setTest(!0),ot.setScissorTest(!1);const tt=x!==la&&this.type===la,lt=x===la&&this.type!==la;for(let vt=0,B=N.length;vt<B;vt++){const J=N[vt],W=J.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;l.copy(W.mapSize);const mt=W.getFrameExtents();if(l.multiply(mt),u.copy(W.mapSize),(l.x>v||l.y>v)&&(l.x>v&&(u.x=Math.floor(v/mt.x),l.x=u.x*mt.x,W.mapSize.x=u.x),l.y>v&&(u.y=Math.floor(v/mt.y),l.y=u.y*mt.y,W.mapSize.y=u.y)),W.map===null||tt===!0||lt===!0){const z=this.type!==la?{minFilter:Ci,magFilter:Ci}:{};W.map!==null&&W.map.dispose(),W.map=new ws(l.x,l.y,z),W.map.texture.name=J.name+".shadowMap",W.camera.updateProjectionMatrix()}o.setRenderTarget(W.map),o.clear();const Mt=W.getViewportCount();for(let z=0;z<Mt;z++){const $=W.getViewport(z);h.set(u.x*$.x,u.y*$.y,u.x*$.z,u.y*$.w),ot.viewport(h),W.updateMatrices(J,z),s=W.getFrustum(),L(F,X,W.camera,J,this.type)}W.isPointLightShadow!==!0&&this.type===la&&G(W,X),W.needsUpdate=!1}x=this.type,y.needsUpdate=!1,o.setRenderTarget(U,w,V)};function G(N,F){const X=e.update(D);A.defines.VSM_SAMPLES!==N.blurSamples&&(A.defines.VSM_SAMPLES=N.blurSamples,M.defines.VSM_SAMPLES=N.blurSamples,A.needsUpdate=!0,M.needsUpdate=!0),N.mapPass===null&&(N.mapPass=new ws(l.x,l.y)),A.uniforms.shadow_pass.value=N.map.texture,A.uniforms.resolution.value=N.mapSize,A.uniforms.radius.value=N.radius,o.setRenderTarget(N.mapPass),o.clear(),o.renderBufferDirect(F,null,X,A,D,null),M.uniforms.shadow_pass.value=N.mapPass.texture,M.uniforms.resolution.value=N.mapSize,M.uniforms.radius.value=N.radius,o.setRenderTarget(N.map),o.clear(),o.renderBufferDirect(F,null,X,M,D,null)}function P(N,F,X,U){let w=null;const V=X.isPointLight===!0?N.customDistanceMaterial:N.customDepthMaterial;if(V!==void 0)w=V;else if(w=X.isPointLight===!0?p:d,o.localClippingEnabled&&F.clipShadows===!0&&Array.isArray(F.clippingPlanes)&&F.clippingPlanes.length!==0||F.displacementMap&&F.displacementScale!==0||F.alphaMap&&F.alphaTest>0||F.map&&F.alphaTest>0||F.alphaToCoverage===!0){const ot=w.uuid,tt=F.uuid;let lt=m[ot];lt===void 0&&(lt={},m[ot]=lt);let vt=lt[tt];vt===void 0&&(vt=w.clone(),lt[tt]=vt,F.addEventListener("dispose",j)),w=vt}if(w.visible=F.visible,w.wireframe=F.wireframe,U===la?w.side=F.shadowSide!==null?F.shadowSide:F.side:w.side=F.shadowSide!==null?F.shadowSide:S[F.side],w.alphaMap=F.alphaMap,w.alphaTest=F.alphaToCoverage===!0?.5:F.alphaTest,w.map=F.map,w.clipShadows=F.clipShadows,w.clippingPlanes=F.clippingPlanes,w.clipIntersection=F.clipIntersection,w.displacementMap=F.displacementMap,w.displacementScale=F.displacementScale,w.displacementBias=F.displacementBias,w.wireframeLinewidth=F.wireframeLinewidth,w.linewidth=F.linewidth,X.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const ot=o.properties.get(w);ot.light=X}return w}function L(N,F,X,U,w){if(N.visible===!1)return;if(N.layers.test(F.layers)&&(N.isMesh||N.isLine||N.isPoints)&&(N.castShadow||N.receiveShadow&&w===la)&&(!N.frustumCulled||s.intersectsObject(N))){N.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,N.matrixWorld);const tt=e.update(N),lt=N.material;if(Array.isArray(lt)){const vt=tt.groups;for(let B=0,J=vt.length;B<J;B++){const W=vt[B],mt=lt[W.materialIndex];if(mt&&mt.visible){const Mt=P(N,mt,U,w);N.onBeforeShadow(o,N,F,X,tt,Mt,W),o.renderBufferDirect(X,null,tt,Mt,N,W),N.onAfterShadow(o,N,F,X,tt,Mt,W)}}}else if(lt.visible){const vt=P(N,lt,U,w);N.onBeforeShadow(o,N,F,X,tt,vt,null),o.renderBufferDirect(X,null,tt,vt,N,null),N.onAfterShadow(o,N,F,X,tt,vt,null)}}const ot=N.children;for(let tt=0,lt=ot.length;tt<lt;tt++)L(ot[tt],F,X,U,w)}function j(N){N.target.removeEventListener("dispose",j);for(const X in m){const U=m[X],w=N.target.uuid;w in U&&(U[w].dispose(),delete U[w])}}}const _b={[Oh]:Ph,[Bh]:Gh,[Fh]:Hh,[wr]:Ih,[Ph]:Oh,[Gh]:Bh,[Hh]:Fh,[Ih]:wr};function $b(o,e){function i(){let k=!1;const zt=new sn;let bt=null;const Gt=new sn(0,0,0,0);return{setMask:function(Rt){bt!==Rt&&!k&&(o.colorMask(Rt,Rt,Rt,Rt),bt=Rt)},setLocked:function(Rt){k=Rt},setClear:function(Rt,gt,Ht,oe,Ie){Ie===!0&&(Rt*=oe,gt*=oe,Ht*=oe),zt.set(Rt,gt,Ht,oe),Gt.equals(zt)===!1&&(o.clearColor(Rt,gt,Ht,oe),Gt.copy(zt))},reset:function(){k=!1,bt=null,Gt.set(-1,0,0,0)}}}function s(){let k=!1,zt=!1,bt=null,Gt=null,Rt=null;return{setReversed:function(gt){if(zt!==gt){const Ht=e.get("EXT_clip_control");gt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT),zt=gt;const oe=Rt;Rt=null,this.setClear(oe)}},getReversed:function(){return zt},setTest:function(gt){gt?Tt(o.DEPTH_TEST):Bt(o.DEPTH_TEST)},setMask:function(gt){bt!==gt&&!k&&(o.depthMask(gt),bt=gt)},setFunc:function(gt){if(zt&&(gt=_b[gt]),Gt!==gt){switch(gt){case Oh:o.depthFunc(o.NEVER);break;case Ph:o.depthFunc(o.ALWAYS);break;case Bh:o.depthFunc(o.LESS);break;case wr:o.depthFunc(o.LEQUAL);break;case Fh:o.depthFunc(o.EQUAL);break;case Ih:o.depthFunc(o.GEQUAL);break;case Gh:o.depthFunc(o.GREATER);break;case Hh:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}Gt=gt}},setLocked:function(gt){k=gt},setClear:function(gt){Rt!==gt&&(zt&&(gt=1-gt),o.clearDepth(gt),Rt=gt)},reset:function(){k=!1,bt=null,Gt=null,Rt=null,zt=!1}}}function l(){let k=!1,zt=null,bt=null,Gt=null,Rt=null,gt=null,Ht=null,oe=null,Ie=null;return{setTest:function(we){k||(we?Tt(o.STENCIL_TEST):Bt(o.STENCIL_TEST))},setMask:function(we){zt!==we&&!k&&(o.stencilMask(we),zt=we)},setFunc:function(we,vn,mi){(bt!==we||Gt!==vn||Rt!==mi)&&(o.stencilFunc(we,vn,mi),bt=we,Gt=vn,Rt=mi)},setOp:function(we,vn,mi){(gt!==we||Ht!==vn||oe!==mi)&&(o.stencilOp(we,vn,mi),gt=we,Ht=vn,oe=mi)},setLocked:function(we){k=we},setClear:function(we){Ie!==we&&(o.clearStencil(we),Ie=we)},reset:function(){k=!1,zt=null,bt=null,Gt=null,Rt=null,gt=null,Ht=null,oe=null,Ie=null}}}const u=new i,h=new s,d=new l,p=new WeakMap,m=new WeakMap;let v={},S={},A=new WeakMap,M=[],R=null,D=!1,y=null,x=null,G=null,P=null,L=null,j=null,N=null,F=new Fe(0,0,0),X=0,U=!1,w=null,V=null,ot=null,tt=null,lt=null;const vt=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,J=0;const W=o.getParameter(o.VERSION);W.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(W)[1]),B=J>=1):W.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),B=J>=2);let mt=null,Mt={};const z=o.getParameter(o.SCISSOR_BOX),$=o.getParameter(o.VIEWPORT),Et=new sn().fromArray(z),Q=new sn().fromArray($);function ft(k,zt,bt,Gt){const Rt=new Uint8Array(4),gt=o.createTexture();o.bindTexture(k,gt),o.texParameteri(k,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(k,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Ht=0;Ht<bt;Ht++)k===o.TEXTURE_3D||k===o.TEXTURE_2D_ARRAY?o.texImage3D(zt,0,o.RGBA,1,1,Gt,0,o.RGBA,o.UNSIGNED_BYTE,Rt):o.texImage2D(zt+Ht,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,Rt);return gt}const Ct={};Ct[o.TEXTURE_2D]=ft(o.TEXTURE_2D,o.TEXTURE_2D,1),Ct[o.TEXTURE_CUBE_MAP]=ft(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ct[o.TEXTURE_2D_ARRAY]=ft(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),Ct[o.TEXTURE_3D]=ft(o.TEXTURE_3D,o.TEXTURE_3D,1,1),u.setClear(0,0,0,1),h.setClear(1),d.setClear(0),Tt(o.DEPTH_TEST),h.setFunc(wr),Qt(!1),fe(Cv),Tt(o.CULL_FACE),C(Xa);function Tt(k){v[k]!==!0&&(o.enable(k),v[k]=!0)}function Bt(k){v[k]!==!1&&(o.disable(k),v[k]=!1)}function Zt(k,zt){return S[k]!==zt?(o.bindFramebuffer(k,zt),S[k]=zt,k===o.DRAW_FRAMEBUFFER&&(S[o.FRAMEBUFFER]=zt),k===o.FRAMEBUFFER&&(S[o.DRAW_FRAMEBUFFER]=zt),!0):!1}function _t(k,zt){let bt=M,Gt=!1;if(k){bt=A.get(zt),bt===void 0&&(bt=[],A.set(zt,bt));const Rt=k.textures;if(bt.length!==Rt.length||bt[0]!==o.COLOR_ATTACHMENT0){for(let gt=0,Ht=Rt.length;gt<Ht;gt++)bt[gt]=o.COLOR_ATTACHMENT0+gt;bt.length=Rt.length,Gt=!0}}else bt[0]!==o.BACK&&(bt[0]=o.BACK,Gt=!0);Gt&&o.drawBuffers(bt)}function Se(k){return R!==k?(o.useProgram(k),R=k,!0):!1}const ze={[Es]:o.FUNC_ADD,[kA]:o.FUNC_SUBTRACT,[qA]:o.FUNC_REVERSE_SUBTRACT};ze[XA]=o.MIN,ze[jA]=o.MAX;const ce={[WA]:o.ZERO,[KA]:o.ONE,[YA]:o.SRC_COLOR,[Nh]:o.SRC_ALPHA,[ty]:o.SRC_ALPHA_SATURATE,[_A]:o.DST_COLOR,[JA]:o.DST_ALPHA,[QA]:o.ONE_MINUS_SRC_COLOR,[zh]:o.ONE_MINUS_SRC_ALPHA,[$A]:o.ONE_MINUS_DST_COLOR,[ZA]:o.ONE_MINUS_DST_ALPHA,[ey]:o.CONSTANT_COLOR,[ny]:o.ONE_MINUS_CONSTANT_COLOR,[iy]:o.CONSTANT_ALPHA,[ay]:o.ONE_MINUS_CONSTANT_ALPHA};function C(k,zt,bt,Gt,Rt,gt,Ht,oe,Ie,we){if(k===Xa){D===!0&&(Bt(o.BLEND),D=!1);return}if(D===!1&&(Tt(o.BLEND),D=!0),k!==VA){if(k!==y||we!==U){if((x!==Es||L!==Es)&&(o.blendEquation(o.FUNC_ADD),x=Es,L=Es),we)switch(k){case br:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case wv:o.blendFunc(o.ONE,o.ONE);break;case Dv:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case Uv:o.blendFuncSeparate(o.DST_COLOR,o.ONE_MINUS_SRC_ALPHA,o.ZERO,o.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case br:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case wv:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE,o.ONE,o.ONE);break;case Dv:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Uv:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}G=null,P=null,j=null,N=null,F.set(0,0,0),X=0,y=k,U=we}return}Rt=Rt||zt,gt=gt||bt,Ht=Ht||Gt,(zt!==x||Rt!==L)&&(o.blendEquationSeparate(ze[zt],ze[Rt]),x=zt,L=Rt),(bt!==G||Gt!==P||gt!==j||Ht!==N)&&(o.blendFuncSeparate(ce[bt],ce[Gt],ce[gt],ce[Ht]),G=bt,P=Gt,j=gt,N=Ht),(oe.equals(F)===!1||Ie!==X)&&(o.blendColor(oe.r,oe.g,oe.b,Ie),F.copy(oe),X=Ie),y=k,U=!1}function St(k,zt){k.side===Oi?Bt(o.CULL_FACE):Tt(o.CULL_FACE);let bt=k.side===Wn;zt&&(bt=!bt),Qt(bt),k.blending===br&&k.transparent===!1?C(Xa):C(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),h.setFunc(k.depthFunc),h.setTest(k.depthTest),h.setMask(k.depthWrite),u.setMask(k.colorWrite);const Gt=k.stencilWrite;d.setTest(Gt),Gt&&(d.setMask(k.stencilWriteMask),d.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),d.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),ae(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?Tt(o.SAMPLE_ALPHA_TO_COVERAGE):Bt(o.SAMPLE_ALPHA_TO_COVERAGE)}function Qt(k){w!==k&&(k?o.frontFace(o.CW):o.frontFace(o.CCW),w=k)}function fe(k){k!==IA?(Tt(o.CULL_FACE),k!==V&&(k===Cv?o.cullFace(o.BACK):k===GA?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):Bt(o.CULL_FACE),V=k}function Dt(k){k!==ot&&(B&&o.lineWidth(k),ot=k)}function ae(k,zt,bt){k?(Tt(o.POLYGON_OFFSET_FILL),(tt!==zt||lt!==bt)&&(o.polygonOffset(zt,bt),tt=zt,lt=bt)):Bt(o.POLYGON_OFFSET_FILL)}function jt(k){k?Tt(o.SCISSOR_TEST):Bt(o.SCISSOR_TEST)}function se(k){k===void 0&&(k=o.TEXTURE0+vt-1),mt!==k&&(o.activeTexture(k),mt=k)}function en(k,zt,bt){bt===void 0&&(mt===null?bt=o.TEXTURE0+vt-1:bt=mt);let Gt=Mt[bt];Gt===void 0&&(Gt={type:void 0,texture:void 0},Mt[bt]=Gt),(Gt.type!==k||Gt.texture!==zt)&&(mt!==bt&&(o.activeTexture(bt),mt=bt),o.bindTexture(k,zt||Ct[k]),Gt.type=k,Gt.texture=zt)}function O(){const k=Mt[mt];k!==void 0&&k.type!==void 0&&(o.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function E(){try{o.compressedTexImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function et(){try{o.compressedTexImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function dt(){try{o.texSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function At(){try{o.texSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ct(){try{o.compressedTexSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Wt(){try{o.compressedTexSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Lt(){try{o.texStorage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function qt(){try{o.texStorage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Kt(){try{o.texImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function yt(){try{o.texImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Ut(k){Et.equals(k)===!1&&(o.scissor(k.x,k.y,k.z,k.w),Et.copy(k))}function Yt(k){Q.equals(k)===!1&&(o.viewport(k.x,k.y,k.z,k.w),Q.copy(k))}function kt(k,zt){let bt=m.get(zt);bt===void 0&&(bt=new WeakMap,m.set(zt,bt));let Gt=bt.get(k);Gt===void 0&&(Gt=o.getUniformBlockIndex(zt,k.name),bt.set(k,Gt))}function Nt(k,zt){const Gt=m.get(zt).get(k);p.get(zt)!==Gt&&(o.uniformBlockBinding(zt,Gt,k.__bindingPointIndex),p.set(zt,Gt))}function re(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),h.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),v={},mt=null,Mt={},S={},A=new WeakMap,M=[],R=null,D=!1,y=null,x=null,G=null,P=null,L=null,j=null,N=null,F=new Fe(0,0,0),X=0,U=!1,w=null,V=null,ot=null,tt=null,lt=null,Et.set(0,0,o.canvas.width,o.canvas.height),Q.set(0,0,o.canvas.width,o.canvas.height),u.reset(),h.reset(),d.reset()}return{buffers:{color:u,depth:h,stencil:d},enable:Tt,disable:Bt,bindFramebuffer:Zt,drawBuffers:_t,useProgram:Se,setBlending:C,setMaterial:St,setFlipSided:Qt,setCullFace:fe,setLineWidth:Dt,setPolygonOffset:ae,setScissorTest:jt,activeTexture:se,bindTexture:en,unbindTexture:O,compressedTexImage2D:E,compressedTexImage3D:et,texImage2D:Kt,texImage3D:yt,updateUBOMapping:kt,uniformBlockBinding:Nt,texStorage2D:Lt,texStorage3D:qt,texSubImage2D:dt,texSubImage3D:At,compressedTexSubImage2D:ct,compressedTexSubImage3D:Wt,scissor:Ut,viewport:Yt,reset:re}}function tR(o,e,i,s,l,u,h){const d=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,p=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),m=new xe,v=new WeakMap;let S;const A=new WeakMap;let M=!1;try{M=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function R(O,E){return M?new OffscreenCanvas(O,E):Pc("canvas")}function D(O,E,et){let dt=1;const At=en(O);if((At.width>et||At.height>et)&&(dt=et/Math.max(At.width,At.height)),dt<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const ct=Math.floor(dt*At.width),Wt=Math.floor(dt*At.height);S===void 0&&(S=R(ct,Wt));const Lt=E?R(ct,Wt):S;return Lt.width=ct,Lt.height=Wt,Lt.getContext("2d").drawImage(O,0,0,ct,Wt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+At.width+"x"+At.height+") to ("+ct+"x"+Wt+")."),Lt}else return"data"in O&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+At.width+"x"+At.height+")."),O;return O}function y(O){return O.generateMipmaps}function x(O){o.generateMipmap(O)}function G(O){return O.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?o.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function P(O,E,et,dt,At=!1){if(O!==null){if(o[O]!==void 0)return o[O];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let ct=E;if(E===o.RED&&(et===o.FLOAT&&(ct=o.R32F),et===o.HALF_FLOAT&&(ct=o.R16F),et===o.UNSIGNED_BYTE&&(ct=o.R8)),E===o.RED_INTEGER&&(et===o.UNSIGNED_BYTE&&(ct=o.R8UI),et===o.UNSIGNED_SHORT&&(ct=o.R16UI),et===o.UNSIGNED_INT&&(ct=o.R32UI),et===o.BYTE&&(ct=o.R8I),et===o.SHORT&&(ct=o.R16I),et===o.INT&&(ct=o.R32I)),E===o.RG&&(et===o.FLOAT&&(ct=o.RG32F),et===o.HALF_FLOAT&&(ct=o.RG16F),et===o.UNSIGNED_BYTE&&(ct=o.RG8)),E===o.RG_INTEGER&&(et===o.UNSIGNED_BYTE&&(ct=o.RG8UI),et===o.UNSIGNED_SHORT&&(ct=o.RG16UI),et===o.UNSIGNED_INT&&(ct=o.RG32UI),et===o.BYTE&&(ct=o.RG8I),et===o.SHORT&&(ct=o.RG16I),et===o.INT&&(ct=o.RG32I)),E===o.RGB_INTEGER&&(et===o.UNSIGNED_BYTE&&(ct=o.RGB8UI),et===o.UNSIGNED_SHORT&&(ct=o.RGB16UI),et===o.UNSIGNED_INT&&(ct=o.RGB32UI),et===o.BYTE&&(ct=o.RGB8I),et===o.SHORT&&(ct=o.RGB16I),et===o.INT&&(ct=o.RGB32I)),E===o.RGBA_INTEGER&&(et===o.UNSIGNED_BYTE&&(ct=o.RGBA8UI),et===o.UNSIGNED_SHORT&&(ct=o.RGBA16UI),et===o.UNSIGNED_INT&&(ct=o.RGBA32UI),et===o.BYTE&&(ct=o.RGBA8I),et===o.SHORT&&(ct=o.RGBA16I),et===o.INT&&(ct=o.RGBA32I)),E===o.RGB&&et===o.UNSIGNED_INT_5_9_9_9_REV&&(ct=o.RGB9_E5),E===o.RGBA){const Wt=At?zc:Ne.getTransfer(dt);et===o.FLOAT&&(ct=o.RGBA32F),et===o.HALF_FLOAT&&(ct=o.RGBA16F),et===o.UNSIGNED_BYTE&&(ct=Wt===qe?o.SRGB8_ALPHA8:o.RGBA8),et===o.UNSIGNED_SHORT_4_4_4_4&&(ct=o.RGBA4),et===o.UNSIGNED_SHORT_5_5_5_1&&(ct=o.RGB5_A1)}return(ct===o.R16F||ct===o.R32F||ct===o.RG16F||ct===o.RG32F||ct===o.RGBA16F||ct===o.RGBA32F)&&e.get("EXT_color_buffer_float"),ct}function L(O,E){let et;return O?E===null||E===Rs||E===Go?et=o.DEPTH24_STENCIL8:E===ua?et=o.DEPTH32F_STENCIL8:E===Io&&(et=o.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Rs||E===Go?et=o.DEPTH_COMPONENT24:E===ua?et=o.DEPTH_COMPONENT32F:E===Io&&(et=o.DEPTH_COMPONENT16),et}function j(O,E){return y(O)===!0||O.isFramebufferTexture&&O.minFilter!==Ci&&O.minFilter!==Pi?Math.log2(Math.max(E.width,E.height))+1:O.mipmaps!==void 0&&O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?E.mipmaps.length:1}function N(O){const E=O.target;E.removeEventListener("dispose",N),X(E),E.isVideoTexture&&v.delete(E)}function F(O){const E=O.target;E.removeEventListener("dispose",F),w(E)}function X(O){const E=s.get(O);if(E.__webglInit===void 0)return;const et=O.source,dt=A.get(et);if(dt){const At=dt[E.__cacheKey];At.usedTimes--,At.usedTimes===0&&U(O),Object.keys(dt).length===0&&A.delete(et)}s.remove(O)}function U(O){const E=s.get(O);o.deleteTexture(E.__webglTexture);const et=O.source,dt=A.get(et);delete dt[E.__cacheKey],h.memory.textures--}function w(O){const E=s.get(O);if(O.depthTexture&&(O.depthTexture.dispose(),s.remove(O.depthTexture)),O.isWebGLCubeRenderTarget)for(let dt=0;dt<6;dt++){if(Array.isArray(E.__webglFramebuffer[dt]))for(let At=0;At<E.__webglFramebuffer[dt].length;At++)o.deleteFramebuffer(E.__webglFramebuffer[dt][At]);else o.deleteFramebuffer(E.__webglFramebuffer[dt]);E.__webglDepthbuffer&&o.deleteRenderbuffer(E.__webglDepthbuffer[dt])}else{if(Array.isArray(E.__webglFramebuffer))for(let dt=0;dt<E.__webglFramebuffer.length;dt++)o.deleteFramebuffer(E.__webglFramebuffer[dt]);else o.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&o.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&o.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let dt=0;dt<E.__webglColorRenderbuffer.length;dt++)E.__webglColorRenderbuffer[dt]&&o.deleteRenderbuffer(E.__webglColorRenderbuffer[dt]);E.__webglDepthRenderbuffer&&o.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const et=O.textures;for(let dt=0,At=et.length;dt<At;dt++){const ct=s.get(et[dt]);ct.__webglTexture&&(o.deleteTexture(ct.__webglTexture),h.memory.textures--),s.remove(et[dt])}s.remove(O)}let V=0;function ot(){V=0}function tt(){const O=V;return O>=l.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+O+" texture units while this GPU supports only "+l.maxTextures),V+=1,O}function lt(O){const E=[];return E.push(O.wrapS),E.push(O.wrapT),E.push(O.wrapR||0),E.push(O.magFilter),E.push(O.minFilter),E.push(O.anisotropy),E.push(O.internalFormat),E.push(O.format),E.push(O.type),E.push(O.generateMipmaps),E.push(O.premultiplyAlpha),E.push(O.flipY),E.push(O.unpackAlignment),E.push(O.colorSpace),E.join()}function vt(O,E){const et=s.get(O);if(O.isVideoTexture&&jt(O),O.isRenderTargetTexture===!1&&O.version>0&&et.__version!==O.version){const dt=O.image;if(dt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(dt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Ct(et,O,E);return}}i.bindTexture(o.TEXTURE_2D,et.__webglTexture,o.TEXTURE0+E)}function B(O,E){const et=s.get(O);if(O.version>0&&et.__version!==O.version){Ct(et,O,E);return}i.bindTexture(o.TEXTURE_2D_ARRAY,et.__webglTexture,o.TEXTURE0+E)}function J(O,E){const et=s.get(O);if(O.version>0&&et.__version!==O.version){Ct(et,O,E);return}i.bindTexture(o.TEXTURE_3D,et.__webglTexture,o.TEXTURE0+E)}function W(O,E){const et=s.get(O);if(O.version>0&&et.__version!==O.version){Tt(et,O,E);return}i.bindTexture(o.TEXTURE_CUBE_MAP,et.__webglTexture,o.TEXTURE0+E)}const mt={[qh]:o.REPEAT,[bs]:o.CLAMP_TO_EDGE,[Xh]:o.MIRRORED_REPEAT},Mt={[Ci]:o.NEAREST,[py]:o.NEAREST_MIPMAP_NEAREST,[ac]:o.NEAREST_MIPMAP_LINEAR,[Pi]:o.LINEAR,[ih]:o.LINEAR_MIPMAP_NEAREST,[qa]:o.LINEAR_MIPMAP_LINEAR},z={[Sy]:o.NEVER,[by]:o.ALWAYS,[Ay]:o.LESS,[G0]:o.LEQUAL,[yy]:o.EQUAL,[Ty]:o.GEQUAL,[My]:o.GREATER,[Ey]:o.NOTEQUAL};function $(O,E){if(E.type===ua&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===Pi||E.magFilter===ih||E.magFilter===ac||E.magFilter===qa||E.minFilter===Pi||E.minFilter===ih||E.minFilter===ac||E.minFilter===qa)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(O,o.TEXTURE_WRAP_S,mt[E.wrapS]),o.texParameteri(O,o.TEXTURE_WRAP_T,mt[E.wrapT]),(O===o.TEXTURE_3D||O===o.TEXTURE_2D_ARRAY)&&o.texParameteri(O,o.TEXTURE_WRAP_R,mt[E.wrapR]),o.texParameteri(O,o.TEXTURE_MAG_FILTER,Mt[E.magFilter]),o.texParameteri(O,o.TEXTURE_MIN_FILTER,Mt[E.minFilter]),E.compareFunction&&(o.texParameteri(O,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(O,o.TEXTURE_COMPARE_FUNC,z[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Ci||E.minFilter!==ac&&E.minFilter!==qa||E.type===ua&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||s.get(E).__currentAnisotropy){const et=e.get("EXT_texture_filter_anisotropic");o.texParameterf(O,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,l.getMaxAnisotropy())),s.get(E).__currentAnisotropy=E.anisotropy}}}function Et(O,E){let et=!1;O.__webglInit===void 0&&(O.__webglInit=!0,E.addEventListener("dispose",N));const dt=E.source;let At=A.get(dt);At===void 0&&(At={},A.set(dt,At));const ct=lt(E);if(ct!==O.__cacheKey){At[ct]===void 0&&(At[ct]={texture:o.createTexture(),usedTimes:0},h.memory.textures++,et=!0),At[ct].usedTimes++;const Wt=At[O.__cacheKey];Wt!==void 0&&(At[O.__cacheKey].usedTimes--,Wt.usedTimes===0&&U(E)),O.__cacheKey=ct,O.__webglTexture=At[ct].texture}return et}function Q(O,E,et){return Math.floor(Math.floor(O/et)/E)}function ft(O,E,et,dt){const ct=O.updateRanges;if(ct.length===0)i.texSubImage2D(o.TEXTURE_2D,0,0,0,E.width,E.height,et,dt,E.data);else{ct.sort((yt,Ut)=>yt.start-Ut.start);let Wt=0;for(let yt=1;yt<ct.length;yt++){const Ut=ct[Wt],Yt=ct[yt],kt=Ut.start+Ut.count,Nt=Q(Yt.start,E.width,4),re=Q(Ut.start,E.width,4);Yt.start<=kt+1&&Nt===re&&Q(Yt.start+Yt.count-1,E.width,4)===Nt?Ut.count=Math.max(Ut.count,Yt.start+Yt.count-Ut.start):(++Wt,ct[Wt]=Yt)}ct.length=Wt+1;const Lt=o.getParameter(o.UNPACK_ROW_LENGTH),qt=o.getParameter(o.UNPACK_SKIP_PIXELS),Kt=o.getParameter(o.UNPACK_SKIP_ROWS);o.pixelStorei(o.UNPACK_ROW_LENGTH,E.width);for(let yt=0,Ut=ct.length;yt<Ut;yt++){const Yt=ct[yt],kt=Math.floor(Yt.start/4),Nt=Math.ceil(Yt.count/4),re=kt%E.width,k=Math.floor(kt/E.width),zt=Nt,bt=1;o.pixelStorei(o.UNPACK_SKIP_PIXELS,re),o.pixelStorei(o.UNPACK_SKIP_ROWS,k),i.texSubImage2D(o.TEXTURE_2D,0,re,k,zt,bt,et,dt,E.data)}O.clearUpdateRanges(),o.pixelStorei(o.UNPACK_ROW_LENGTH,Lt),o.pixelStorei(o.UNPACK_SKIP_PIXELS,qt),o.pixelStorei(o.UNPACK_SKIP_ROWS,Kt)}}function Ct(O,E,et){let dt=o.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(dt=o.TEXTURE_2D_ARRAY),E.isData3DTexture&&(dt=o.TEXTURE_3D);const At=Et(O,E),ct=E.source;i.bindTexture(dt,O.__webglTexture,o.TEXTURE0+et);const Wt=s.get(ct);if(ct.version!==Wt.__version||At===!0){i.activeTexture(o.TEXTURE0+et);const Lt=Ne.getPrimaries(Ne.workingColorSpace),qt=E.colorSpace===ca?null:Ne.getPrimaries(E.colorSpace),Kt=E.colorSpace===ca||Lt===qt?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,E.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,E.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let yt=D(E.image,!1,l.maxTextureSize);yt=se(E,yt);const Ut=u.convert(E.format,E.colorSpace),Yt=u.convert(E.type);let kt=P(E.internalFormat,Ut,Yt,E.colorSpace,E.isVideoTexture);$(dt,E);let Nt;const re=E.mipmaps,k=E.isVideoTexture!==!0,zt=Wt.__version===void 0||At===!0,bt=ct.dataReady,Gt=j(E,yt);if(E.isDepthTexture)kt=L(E.format===Vo,E.type),zt&&(k?i.texStorage2D(o.TEXTURE_2D,1,kt,yt.width,yt.height):i.texImage2D(o.TEXTURE_2D,0,kt,yt.width,yt.height,0,Ut,Yt,null));else if(E.isDataTexture)if(re.length>0){k&&zt&&i.texStorage2D(o.TEXTURE_2D,Gt,kt,re[0].width,re[0].height);for(let Rt=0,gt=re.length;Rt<gt;Rt++)Nt=re[Rt],k?bt&&i.texSubImage2D(o.TEXTURE_2D,Rt,0,0,Nt.width,Nt.height,Ut,Yt,Nt.data):i.texImage2D(o.TEXTURE_2D,Rt,kt,Nt.width,Nt.height,0,Ut,Yt,Nt.data);E.generateMipmaps=!1}else k?(zt&&i.texStorage2D(o.TEXTURE_2D,Gt,kt,yt.width,yt.height),bt&&ft(E,yt,Ut,Yt)):i.texImage2D(o.TEXTURE_2D,0,kt,yt.width,yt.height,0,Ut,Yt,yt.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){k&&zt&&i.texStorage3D(o.TEXTURE_2D_ARRAY,Gt,kt,re[0].width,re[0].height,yt.depth);for(let Rt=0,gt=re.length;Rt<gt;Rt++)if(Nt=re[Rt],E.format!==bi)if(Ut!==null)if(k){if(bt)if(E.layerUpdates.size>0){const Ht=t0(Nt.width,Nt.height,E.format,E.type);for(const oe of E.layerUpdates){const Ie=Nt.data.subarray(oe*Ht/Nt.data.BYTES_PER_ELEMENT,(oe+1)*Ht/Nt.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,Rt,0,0,oe,Nt.width,Nt.height,1,Ut,Ie)}E.clearLayerUpdates()}else i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,Rt,0,0,0,Nt.width,Nt.height,yt.depth,Ut,Nt.data)}else i.compressedTexImage3D(o.TEXTURE_2D_ARRAY,Rt,kt,Nt.width,Nt.height,yt.depth,0,Nt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else k?bt&&i.texSubImage3D(o.TEXTURE_2D_ARRAY,Rt,0,0,0,Nt.width,Nt.height,yt.depth,Ut,Yt,Nt.data):i.texImage3D(o.TEXTURE_2D_ARRAY,Rt,kt,Nt.width,Nt.height,yt.depth,0,Ut,Yt,Nt.data)}else{k&&zt&&i.texStorage2D(o.TEXTURE_2D,Gt,kt,re[0].width,re[0].height);for(let Rt=0,gt=re.length;Rt<gt;Rt++)Nt=re[Rt],E.format!==bi?Ut!==null?k?bt&&i.compressedTexSubImage2D(o.TEXTURE_2D,Rt,0,0,Nt.width,Nt.height,Ut,Nt.data):i.compressedTexImage2D(o.TEXTURE_2D,Rt,kt,Nt.width,Nt.height,0,Nt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):k?bt&&i.texSubImage2D(o.TEXTURE_2D,Rt,0,0,Nt.width,Nt.height,Ut,Yt,Nt.data):i.texImage2D(o.TEXTURE_2D,Rt,kt,Nt.width,Nt.height,0,Ut,Yt,Nt.data)}else if(E.isDataArrayTexture)if(k){if(zt&&i.texStorage3D(o.TEXTURE_2D_ARRAY,Gt,kt,yt.width,yt.height,yt.depth),bt)if(E.layerUpdates.size>0){const Rt=t0(yt.width,yt.height,E.format,E.type);for(const gt of E.layerUpdates){const Ht=yt.data.subarray(gt*Rt/yt.data.BYTES_PER_ELEMENT,(gt+1)*Rt/yt.data.BYTES_PER_ELEMENT);i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,gt,yt.width,yt.height,1,Ut,Yt,Ht)}E.clearLayerUpdates()}else i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,yt.width,yt.height,yt.depth,Ut,Yt,yt.data)}else i.texImage3D(o.TEXTURE_2D_ARRAY,0,kt,yt.width,yt.height,yt.depth,0,Ut,Yt,yt.data);else if(E.isData3DTexture)k?(zt&&i.texStorage3D(o.TEXTURE_3D,Gt,kt,yt.width,yt.height,yt.depth),bt&&i.texSubImage3D(o.TEXTURE_3D,0,0,0,0,yt.width,yt.height,yt.depth,Ut,Yt,yt.data)):i.texImage3D(o.TEXTURE_3D,0,kt,yt.width,yt.height,yt.depth,0,Ut,Yt,yt.data);else if(E.isFramebufferTexture){if(zt)if(k)i.texStorage2D(o.TEXTURE_2D,Gt,kt,yt.width,yt.height);else{let Rt=yt.width,gt=yt.height;for(let Ht=0;Ht<Gt;Ht++)i.texImage2D(o.TEXTURE_2D,Ht,kt,Rt,gt,0,Ut,Yt,null),Rt>>=1,gt>>=1}}else if(re.length>0){if(k&&zt){const Rt=en(re[0]);i.texStorage2D(o.TEXTURE_2D,Gt,kt,Rt.width,Rt.height)}for(let Rt=0,gt=re.length;Rt<gt;Rt++)Nt=re[Rt],k?bt&&i.texSubImage2D(o.TEXTURE_2D,Rt,0,0,Ut,Yt,Nt):i.texImage2D(o.TEXTURE_2D,Rt,kt,Ut,Yt,Nt);E.generateMipmaps=!1}else if(k){if(zt){const Rt=en(yt);i.texStorage2D(o.TEXTURE_2D,Gt,kt,Rt.width,Rt.height)}bt&&i.texSubImage2D(o.TEXTURE_2D,0,0,0,Ut,Yt,yt)}else i.texImage2D(o.TEXTURE_2D,0,kt,Ut,Yt,yt);y(E)&&x(dt),Wt.__version=ct.version,E.onUpdate&&E.onUpdate(E)}O.__version=E.version}function Tt(O,E,et){if(E.image.length!==6)return;const dt=Et(O,E),At=E.source;i.bindTexture(o.TEXTURE_CUBE_MAP,O.__webglTexture,o.TEXTURE0+et);const ct=s.get(At);if(At.version!==ct.__version||dt===!0){i.activeTexture(o.TEXTURE0+et);const Wt=Ne.getPrimaries(Ne.workingColorSpace),Lt=E.colorSpace===ca?null:Ne.getPrimaries(E.colorSpace),qt=E.colorSpace===ca||Wt===Lt?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,E.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,E.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,qt);const Kt=E.isCompressedTexture||E.image[0].isCompressedTexture,yt=E.image[0]&&E.image[0].isDataTexture,Ut=[];for(let gt=0;gt<6;gt++)!Kt&&!yt?Ut[gt]=D(E.image[gt],!0,l.maxCubemapSize):Ut[gt]=yt?E.image[gt].image:E.image[gt],Ut[gt]=se(E,Ut[gt]);const Yt=Ut[0],kt=u.convert(E.format,E.colorSpace),Nt=u.convert(E.type),re=P(E.internalFormat,kt,Nt,E.colorSpace),k=E.isVideoTexture!==!0,zt=ct.__version===void 0||dt===!0,bt=At.dataReady;let Gt=j(E,Yt);$(o.TEXTURE_CUBE_MAP,E);let Rt;if(Kt){k&&zt&&i.texStorage2D(o.TEXTURE_CUBE_MAP,Gt,re,Yt.width,Yt.height);for(let gt=0;gt<6;gt++){Rt=Ut[gt].mipmaps;for(let Ht=0;Ht<Rt.length;Ht++){const oe=Rt[Ht];E.format!==bi?kt!==null?k?bt&&i.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,0,0,oe.width,oe.height,kt,oe.data):i.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,re,oe.width,oe.height,0,oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):k?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,0,0,oe.width,oe.height,kt,Nt,oe.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,re,oe.width,oe.height,0,kt,Nt,oe.data)}}}else{if(Rt=E.mipmaps,k&&zt){Rt.length>0&&Gt++;const gt=en(Ut[0]);i.texStorage2D(o.TEXTURE_CUBE_MAP,Gt,re,gt.width,gt.height)}for(let gt=0;gt<6;gt++)if(yt){k?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,Ut[gt].width,Ut[gt].height,kt,Nt,Ut[gt].data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,re,Ut[gt].width,Ut[gt].height,0,kt,Nt,Ut[gt].data);for(let Ht=0;Ht<Rt.length;Ht++){const Ie=Rt[Ht].image[gt].image;k?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,0,0,Ie.width,Ie.height,kt,Nt,Ie.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,re,Ie.width,Ie.height,0,kt,Nt,Ie.data)}}else{k?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,kt,Nt,Ut[gt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,re,kt,Nt,Ut[gt]);for(let Ht=0;Ht<Rt.length;Ht++){const oe=Rt[Ht];k?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,0,0,kt,Nt,oe.image[gt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,re,kt,Nt,oe.image[gt])}}}y(E)&&x(o.TEXTURE_CUBE_MAP),ct.__version=At.version,E.onUpdate&&E.onUpdate(E)}O.__version=E.version}function Bt(O,E,et,dt,At,ct){const Wt=u.convert(et.format,et.colorSpace),Lt=u.convert(et.type),qt=P(et.internalFormat,Wt,Lt,et.colorSpace),Kt=s.get(E),yt=s.get(et);if(yt.__renderTarget=E,!Kt.__hasExternalTextures){const Ut=Math.max(1,E.width>>ct),Yt=Math.max(1,E.height>>ct);At===o.TEXTURE_3D||At===o.TEXTURE_2D_ARRAY?i.texImage3D(At,ct,qt,Ut,Yt,E.depth,0,Wt,Lt,null):i.texImage2D(At,ct,qt,Ut,Yt,0,Wt,Lt,null)}i.bindFramebuffer(o.FRAMEBUFFER,O),ae(E)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,dt,At,yt.__webglTexture,0,Dt(E)):(At===o.TEXTURE_2D||At>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&At<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,dt,At,yt.__webglTexture,ct),i.bindFramebuffer(o.FRAMEBUFFER,null)}function Zt(O,E,et){if(o.bindRenderbuffer(o.RENDERBUFFER,O),E.depthBuffer){const dt=E.depthTexture,At=dt&&dt.isDepthTexture?dt.type:null,ct=L(E.stencilBuffer,At),Wt=E.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Lt=Dt(E);ae(E)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Lt,ct,E.width,E.height):et?o.renderbufferStorageMultisample(o.RENDERBUFFER,Lt,ct,E.width,E.height):o.renderbufferStorage(o.RENDERBUFFER,ct,E.width,E.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,Wt,o.RENDERBUFFER,O)}else{const dt=E.textures;for(let At=0;At<dt.length;At++){const ct=dt[At],Wt=u.convert(ct.format,ct.colorSpace),Lt=u.convert(ct.type),qt=P(ct.internalFormat,Wt,Lt,ct.colorSpace),Kt=Dt(E);et&&ae(E)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,Kt,qt,E.width,E.height):ae(E)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Kt,qt,E.width,E.height):o.renderbufferStorage(o.RENDERBUFFER,qt,E.width,E.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function _t(O,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(i.bindFramebuffer(o.FRAMEBUFFER,O),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const dt=s.get(E.depthTexture);dt.__renderTarget=E,(!dt.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),vt(E.depthTexture,0);const At=dt.__webglTexture,ct=Dt(E);if(E.depthTexture.format===Ho)ae(E)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,At,0,ct):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,At,0);else if(E.depthTexture.format===Vo)ae(E)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,At,0,ct):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,At,0);else throw new Error("Unknown depthTexture format")}function Se(O){const E=s.get(O),et=O.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==O.depthTexture){const dt=O.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),dt){const At=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,dt.removeEventListener("dispose",At)};dt.addEventListener("dispose",At),E.__depthDisposeCallback=At}E.__boundDepthTexture=dt}if(O.depthTexture&&!E.__autoAllocateDepthBuffer){if(et)throw new Error("target.depthTexture not supported in Cube render targets");const dt=O.texture.mipmaps;dt&&dt.length>0?_t(E.__webglFramebuffer[0],O):_t(E.__webglFramebuffer,O)}else if(et){E.__webglDepthbuffer=[];for(let dt=0;dt<6;dt++)if(i.bindFramebuffer(o.FRAMEBUFFER,E.__webglFramebuffer[dt]),E.__webglDepthbuffer[dt]===void 0)E.__webglDepthbuffer[dt]=o.createRenderbuffer(),Zt(E.__webglDepthbuffer[dt],O,!1);else{const At=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,ct=E.__webglDepthbuffer[dt];o.bindRenderbuffer(o.RENDERBUFFER,ct),o.framebufferRenderbuffer(o.FRAMEBUFFER,At,o.RENDERBUFFER,ct)}}else{const dt=O.texture.mipmaps;if(dt&&dt.length>0?i.bindFramebuffer(o.FRAMEBUFFER,E.__webglFramebuffer[0]):i.bindFramebuffer(o.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=o.createRenderbuffer(),Zt(E.__webglDepthbuffer,O,!1);else{const At=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,ct=E.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,ct),o.framebufferRenderbuffer(o.FRAMEBUFFER,At,o.RENDERBUFFER,ct)}}i.bindFramebuffer(o.FRAMEBUFFER,null)}function ze(O,E,et){const dt=s.get(O);E!==void 0&&Bt(dt.__webglFramebuffer,O,O.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),et!==void 0&&Se(O)}function ce(O){const E=O.texture,et=s.get(O),dt=s.get(E);O.addEventListener("dispose",F);const At=O.textures,ct=O.isWebGLCubeRenderTarget===!0,Wt=At.length>1;if(Wt||(dt.__webglTexture===void 0&&(dt.__webglTexture=o.createTexture()),dt.__version=E.version,h.memory.textures++),ct){et.__webglFramebuffer=[];for(let Lt=0;Lt<6;Lt++)if(E.mipmaps&&E.mipmaps.length>0){et.__webglFramebuffer[Lt]=[];for(let qt=0;qt<E.mipmaps.length;qt++)et.__webglFramebuffer[Lt][qt]=o.createFramebuffer()}else et.__webglFramebuffer[Lt]=o.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){et.__webglFramebuffer=[];for(let Lt=0;Lt<E.mipmaps.length;Lt++)et.__webglFramebuffer[Lt]=o.createFramebuffer()}else et.__webglFramebuffer=o.createFramebuffer();if(Wt)for(let Lt=0,qt=At.length;Lt<qt;Lt++){const Kt=s.get(At[Lt]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=o.createTexture(),h.memory.textures++)}if(O.samples>0&&ae(O)===!1){et.__webglMultisampledFramebuffer=o.createFramebuffer(),et.__webglColorRenderbuffer=[],i.bindFramebuffer(o.FRAMEBUFFER,et.__webglMultisampledFramebuffer);for(let Lt=0;Lt<At.length;Lt++){const qt=At[Lt];et.__webglColorRenderbuffer[Lt]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,et.__webglColorRenderbuffer[Lt]);const Kt=u.convert(qt.format,qt.colorSpace),yt=u.convert(qt.type),Ut=P(qt.internalFormat,Kt,yt,qt.colorSpace,O.isXRRenderTarget===!0),Yt=Dt(O);o.renderbufferStorageMultisample(o.RENDERBUFFER,Yt,Ut,O.width,O.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.RENDERBUFFER,et.__webglColorRenderbuffer[Lt])}o.bindRenderbuffer(o.RENDERBUFFER,null),O.depthBuffer&&(et.__webglDepthRenderbuffer=o.createRenderbuffer(),Zt(et.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(o.FRAMEBUFFER,null)}}if(ct){i.bindTexture(o.TEXTURE_CUBE_MAP,dt.__webglTexture),$(o.TEXTURE_CUBE_MAP,E);for(let Lt=0;Lt<6;Lt++)if(E.mipmaps&&E.mipmaps.length>0)for(let qt=0;qt<E.mipmaps.length;qt++)Bt(et.__webglFramebuffer[Lt][qt],O,E,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,qt);else Bt(et.__webglFramebuffer[Lt],O,E,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0);y(E)&&x(o.TEXTURE_CUBE_MAP),i.unbindTexture()}else if(Wt){for(let Lt=0,qt=At.length;Lt<qt;Lt++){const Kt=At[Lt],yt=s.get(Kt);i.bindTexture(o.TEXTURE_2D,yt.__webglTexture),$(o.TEXTURE_2D,Kt),Bt(et.__webglFramebuffer,O,Kt,o.COLOR_ATTACHMENT0+Lt,o.TEXTURE_2D,0),y(Kt)&&x(o.TEXTURE_2D)}i.unbindTexture()}else{let Lt=o.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(Lt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(Lt,dt.__webglTexture),$(Lt,E),E.mipmaps&&E.mipmaps.length>0)for(let qt=0;qt<E.mipmaps.length;qt++)Bt(et.__webglFramebuffer[qt],O,E,o.COLOR_ATTACHMENT0,Lt,qt);else Bt(et.__webglFramebuffer,O,E,o.COLOR_ATTACHMENT0,Lt,0);y(E)&&x(Lt),i.unbindTexture()}O.depthBuffer&&Se(O)}function C(O){const E=O.textures;for(let et=0,dt=E.length;et<dt;et++){const At=E[et];if(y(At)){const ct=G(O),Wt=s.get(At).__webglTexture;i.bindTexture(ct,Wt),x(ct),i.unbindTexture()}}}const St=[],Qt=[];function fe(O){if(O.samples>0){if(ae(O)===!1){const E=O.textures,et=O.width,dt=O.height;let At=o.COLOR_BUFFER_BIT;const ct=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Wt=s.get(O),Lt=E.length>1;if(Lt)for(let Kt=0;Kt<E.length;Kt++)i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Kt,o.RENDERBUFFER,null),i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Kt,o.TEXTURE_2D,null,0);i.bindFramebuffer(o.READ_FRAMEBUFFER,Wt.__webglMultisampledFramebuffer);const qt=O.texture.mipmaps;qt&&qt.length>0?i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Wt.__webglFramebuffer[0]):i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Wt.__webglFramebuffer);for(let Kt=0;Kt<E.length;Kt++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(At|=o.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(At|=o.STENCIL_BUFFER_BIT)),Lt){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Wt.__webglColorRenderbuffer[Kt]);const yt=s.get(E[Kt]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,yt,0)}o.blitFramebuffer(0,0,et,dt,0,0,et,dt,At,o.NEAREST),p===!0&&(St.length=0,Qt.length=0,St.push(o.COLOR_ATTACHMENT0+Kt),O.depthBuffer&&O.resolveDepthBuffer===!1&&(St.push(ct),Qt.push(ct),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,Qt)),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,St))}if(i.bindFramebuffer(o.READ_FRAMEBUFFER,null),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),Lt)for(let Kt=0;Kt<E.length;Kt++){i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Kt,o.RENDERBUFFER,Wt.__webglColorRenderbuffer[Kt]);const yt=s.get(E[Kt]).__webglTexture;i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Kt,o.TEXTURE_2D,yt,0)}i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Wt.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.resolveDepthBuffer===!1&&p){const E=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[E])}}}function Dt(O){return Math.min(l.maxSamples,O.samples)}function ae(O){const E=s.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function jt(O){const E=h.render.frame;v.get(O)!==E&&(v.set(O,E),O.update())}function se(O,E){const et=O.colorSpace,dt=O.format,At=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||et!==Cs&&et!==ca&&(Ne.getTransfer(et)===qe?(dt!==bi||At!==da)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",et)),E}function en(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(m.width=O.naturalWidth||O.width,m.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(m.width=O.displayWidth,m.height=O.displayHeight):(m.width=O.width,m.height=O.height),m}this.allocateTextureUnit=tt,this.resetTextureUnits=ot,this.setTexture2D=vt,this.setTexture2DArray=B,this.setTexture3D=J,this.setTextureCube=W,this.rebindTextures=ze,this.setupRenderTarget=ce,this.updateRenderTargetMipmap=C,this.updateMultisampleRenderTarget=fe,this.setupDepthRenderbuffer=Se,this.setupFrameBufferTexture=Bt,this.useMultisampledRTT=ae}function eR(o,e){function i(s,l=ca){let u;const h=Ne.getTransfer(l);if(s===da)return o.UNSIGNED_BYTE;if(s===Td)return o.UNSIGNED_SHORT_4_4_4_4;if(s===bd)return o.UNSIGNED_SHORT_5_5_5_1;if(s===z0)return o.UNSIGNED_INT_5_9_9_9_REV;if(s===L0)return o.BYTE;if(s===N0)return o.SHORT;if(s===Io)return o.UNSIGNED_SHORT;if(s===Ed)return o.INT;if(s===Rs)return o.UNSIGNED_INT;if(s===ua)return o.FLOAT;if(s===qo)return o.HALF_FLOAT;if(s===O0)return o.ALPHA;if(s===P0)return o.RGB;if(s===bi)return o.RGBA;if(s===Ho)return o.DEPTH_COMPONENT;if(s===Vo)return o.DEPTH_STENCIL;if(s===B0)return o.RED;if(s===Rd)return o.RED_INTEGER;if(s===F0)return o.RG;if(s===Cd)return o.RG_INTEGER;if(s===wd)return o.RGBA_INTEGER;if(s===Cc||s===wc||s===Dc||s===Uc)if(h===qe)if(u=e.get("WEBGL_compressed_texture_s3tc_srgb"),u!==null){if(s===Cc)return u.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===wc)return u.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===Dc)return u.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===Uc)return u.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(u=e.get("WEBGL_compressed_texture_s3tc"),u!==null){if(s===Cc)return u.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===wc)return u.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===Dc)return u.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===Uc)return u.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===jh||s===Wh||s===Kh||s===Yh)if(u=e.get("WEBGL_compressed_texture_pvrtc"),u!==null){if(s===jh)return u.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===Wh)return u.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===Kh)return u.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Yh)return u.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===Qh||s===Jh||s===Zh)if(u=e.get("WEBGL_compressed_texture_etc"),u!==null){if(s===Qh||s===Jh)return h===qe?u.COMPRESSED_SRGB8_ETC2:u.COMPRESSED_RGB8_ETC2;if(s===Zh)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:u.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(s===_h||s===$h||s===td||s===ed||s===nd||s===id||s===ad||s===sd||s===rd||s===od||s===ld||s===cd||s===ud||s===fd)if(u=e.get("WEBGL_compressed_texture_astc"),u!==null){if(s===_h)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:u.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===$h)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:u.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===td)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:u.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===ed)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:u.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===nd)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:u.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===id)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:u.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===ad)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:u.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===sd)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:u.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===rd)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:u.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===od)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:u.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===ld)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:u.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===cd)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:u.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===ud)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:u.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===fd)return h===qe?u.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:u.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===Lc||s===hd||s===dd)if(u=e.get("EXT_texture_compression_bptc"),u!==null){if(s===Lc)return h===qe?u.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:u.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===hd)return u.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===dd)return u.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===I0||s===pd||s===md||s===gd)if(u=e.get("EXT_texture_compression_rgtc"),u!==null){if(s===Lc)return u.COMPRESSED_RED_RGTC1_EXT;if(s===pd)return u.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===md)return u.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===gd)return u.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===Go?o.UNSIGNED_INT_24_8:o[s]!==void 0?o[s]:null}return{convert:i}}const nR=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,iR=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class aR{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,i,s){if(this.texture===null){const l=new Bn,u=e.properties.get(l);u.__webglTexture=i.texture,(i.depthNear!==s.depthNear||i.depthFar!==s.depthFar)&&(this.depthNear=i.depthNear,this.depthFar=i.depthFar),this.texture=l}}getMesh(e){if(this.texture!==null&&this.mesh===null){const i=e.cameras[0].viewport,s=new Ii({vertexShader:nR,fragmentShader:iR,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new Ri(new Wo(20,20),s)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class sR extends Nr{constructor(e,i){super();const s=this;let l=null,u=1,h=null,d="local-floor",p=1,m=null,v=null,S=null,A=null,M=null,R=null;const D=new aR,y=i.getContextAttributes();let x=null,G=null;const P=[],L=[],j=new xe;let N=null;const F=new pi;F.viewport=new sn;const X=new pi;X.viewport=new sn;const U=[F,X],w=new bM;let V=null,ot=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let ft=P[Q];return ft===void 0&&(ft=new Th,P[Q]=ft),ft.getTargetRaySpace()},this.getControllerGrip=function(Q){let ft=P[Q];return ft===void 0&&(ft=new Th,P[Q]=ft),ft.getGripSpace()},this.getHand=function(Q){let ft=P[Q];return ft===void 0&&(ft=new Th,P[Q]=ft),ft.getHandSpace()};function tt(Q){const ft=L.indexOf(Q.inputSource);if(ft===-1)return;const Ct=P[ft];Ct!==void 0&&(Ct.update(Q.inputSource,Q.frame,m||h),Ct.dispatchEvent({type:Q.type,data:Q.inputSource}))}function lt(){l.removeEventListener("select",tt),l.removeEventListener("selectstart",tt),l.removeEventListener("selectend",tt),l.removeEventListener("squeeze",tt),l.removeEventListener("squeezestart",tt),l.removeEventListener("squeezeend",tt),l.removeEventListener("end",lt),l.removeEventListener("inputsourceschange",vt);for(let Q=0;Q<P.length;Q++){const ft=L[Q];ft!==null&&(L[Q]=null,P[Q].disconnect(ft))}V=null,ot=null,D.reset(),e.setRenderTarget(x),M=null,A=null,S=null,l=null,G=null,Et.stop(),s.isPresenting=!1,e.setPixelRatio(N),e.setSize(j.width,j.height,!1),s.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){u=Q,s.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){d=Q,s.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return m||h},this.setReferenceSpace=function(Q){m=Q},this.getBaseLayer=function(){return A!==null?A:M},this.getBinding=function(){return S},this.getFrame=function(){return R},this.getSession=function(){return l},this.setSession=async function(Q){if(l=Q,l!==null){if(x=e.getRenderTarget(),l.addEventListener("select",tt),l.addEventListener("selectstart",tt),l.addEventListener("selectend",tt),l.addEventListener("squeeze",tt),l.addEventListener("squeezestart",tt),l.addEventListener("squeezeend",tt),l.addEventListener("end",lt),l.addEventListener("inputsourceschange",vt),y.xrCompatible!==!0&&await i.makeXRCompatible(),N=e.getPixelRatio(),e.getSize(j),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ct=null,Tt=null,Bt=null;y.depth&&(Bt=y.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,Ct=y.stencil?Vo:Ho,Tt=y.stencil?Go:Rs);const Zt={colorFormat:i.RGBA8,depthFormat:Bt,scaleFactor:u};S=new XRWebGLBinding(l,i),A=S.createProjectionLayer(Zt),l.updateRenderState({layers:[A]}),e.setPixelRatio(1),e.setSize(A.textureWidth,A.textureHeight,!1),G=new ws(A.textureWidth,A.textureHeight,{format:bi,type:da,depthTexture:new Z0(A.textureWidth,A.textureHeight,Tt,void 0,void 0,void 0,void 0,void 0,void 0,Ct),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:A.ignoreDepthValues===!1,resolveStencilBuffer:A.ignoreDepthValues===!1})}else{const Ct={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:u};M=new XRWebGLLayer(l,i,Ct),l.updateRenderState({baseLayer:M}),e.setPixelRatio(1),e.setSize(M.framebufferWidth,M.framebufferHeight,!1),G=new ws(M.framebufferWidth,M.framebufferHeight,{format:bi,type:da,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:M.ignoreDepthValues===!1,resolveStencilBuffer:M.ignoreDepthValues===!1})}G.isXRRenderTarget=!0,this.setFoveation(p),m=null,h=await l.requestReferenceSpace(d),Et.setContext(l),Et.start(),s.isPresenting=!0,s.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return D.getDepthTexture()};function vt(Q){for(let ft=0;ft<Q.removed.length;ft++){const Ct=Q.removed[ft],Tt=L.indexOf(Ct);Tt>=0&&(L[Tt]=null,P[Tt].disconnect(Ct))}for(let ft=0;ft<Q.added.length;ft++){const Ct=Q.added[ft];let Tt=L.indexOf(Ct);if(Tt===-1){for(let Zt=0;Zt<P.length;Zt++)if(Zt>=L.length){L.push(Ct),Tt=Zt;break}else if(L[Zt]===null){L[Zt]=Ct,Tt=Zt;break}if(Tt===-1)break}const Bt=P[Tt];Bt&&Bt.connect(Ct)}}const B=new it,J=new it;function W(Q,ft,Ct){B.setFromMatrixPosition(ft.matrixWorld),J.setFromMatrixPosition(Ct.matrixWorld);const Tt=B.distanceTo(J),Bt=ft.projectionMatrix.elements,Zt=Ct.projectionMatrix.elements,_t=Bt[14]/(Bt[10]-1),Se=Bt[14]/(Bt[10]+1),ze=(Bt[9]+1)/Bt[5],ce=(Bt[9]-1)/Bt[5],C=(Bt[8]-1)/Bt[0],St=(Zt[8]+1)/Zt[0],Qt=_t*C,fe=_t*St,Dt=Tt/(-C+St),ae=Dt*-C;if(ft.matrixWorld.decompose(Q.position,Q.quaternion,Q.scale),Q.translateX(ae),Q.translateZ(Dt),Q.matrixWorld.compose(Q.position,Q.quaternion,Q.scale),Q.matrixWorldInverse.copy(Q.matrixWorld).invert(),Bt[10]===-1)Q.projectionMatrix.copy(ft.projectionMatrix),Q.projectionMatrixInverse.copy(ft.projectionMatrixInverse);else{const jt=_t+Dt,se=Se+Dt,en=Qt-ae,O=fe+(Tt-ae),E=ze*Se/se*jt,et=ce*Se/se*jt;Q.projectionMatrix.makePerspective(en,O,E,et,jt,se),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert()}}function mt(Q,ft){ft===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(ft.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(l===null)return;let ft=Q.near,Ct=Q.far;D.texture!==null&&(D.depthNear>0&&(ft=D.depthNear),D.depthFar>0&&(Ct=D.depthFar)),w.near=X.near=F.near=ft,w.far=X.far=F.far=Ct,(V!==w.near||ot!==w.far)&&(l.updateRenderState({depthNear:w.near,depthFar:w.far}),V=w.near,ot=w.far),F.layers.mask=Q.layers.mask|2,X.layers.mask=Q.layers.mask|4,w.layers.mask=F.layers.mask|X.layers.mask;const Tt=Q.parent,Bt=w.cameras;mt(w,Tt);for(let Zt=0;Zt<Bt.length;Zt++)mt(Bt[Zt],Tt);Bt.length===2?W(w,F,X):w.projectionMatrix.copy(F.projectionMatrix),Mt(Q,w,Tt)};function Mt(Q,ft,Ct){Ct===null?Q.matrix.copy(ft.matrixWorld):(Q.matrix.copy(Ct.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(ft.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(ft.projectionMatrix),Q.projectionMatrixInverse.copy(ft.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=ko*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return w},this.getFoveation=function(){if(!(A===null&&M===null))return p},this.setFoveation=function(Q){p=Q,A!==null&&(A.fixedFoveation=Q),M!==null&&M.fixedFoveation!==void 0&&(M.fixedFoveation=Q)},this.hasDepthSensing=function(){return D.texture!==null},this.getDepthSensingMesh=function(){return D.getMesh(w)};let z=null;function $(Q,ft){if(v=ft.getViewerPose(m||h),R=ft,v!==null){const Ct=v.views;M!==null&&(e.setRenderTargetFramebuffer(G,M.framebuffer),e.setRenderTarget(G));let Tt=!1;Ct.length!==w.cameras.length&&(w.cameras.length=0,Tt=!0);for(let _t=0;_t<Ct.length;_t++){const Se=Ct[_t];let ze=null;if(M!==null)ze=M.getViewport(Se);else{const C=S.getViewSubImage(A,Se);ze=C.viewport,_t===0&&(e.setRenderTargetTextures(G,C.colorTexture,C.depthStencilTexture),e.setRenderTarget(G))}let ce=U[_t];ce===void 0&&(ce=new pi,ce.layers.enable(_t),ce.viewport=new sn,U[_t]=ce),ce.matrix.fromArray(Se.transform.matrix),ce.matrix.decompose(ce.position,ce.quaternion,ce.scale),ce.projectionMatrix.fromArray(Se.projectionMatrix),ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert(),ce.viewport.set(ze.x,ze.y,ze.width,ze.height),_t===0&&(w.matrix.copy(ce.matrix),w.matrix.decompose(w.position,w.quaternion,w.scale)),Tt===!0&&w.cameras.push(ce)}const Bt=l.enabledFeatures;if(Bt&&Bt.includes("depth-sensing")&&l.depthUsage=="gpu-optimized"&&S){const _t=S.getDepthInformation(Ct[0]);_t&&_t.isValid&&_t.texture&&D.init(e,_t,l.renderState)}}for(let Ct=0;Ct<P.length;Ct++){const Tt=L[Ct],Bt=P[Ct];Tt!==null&&Bt!==void 0&&Bt.update(Tt,ft,m||h)}z&&z(Q,ft),ft.detectedPlanes&&s.dispatchEvent({type:"planesdetected",data:ft}),R=null}const Et=new _0;Et.setAnimationLoop($),this.setAnimationLoop=function(Q){z=Q},this.dispose=function(){}}}const As=new Fi,rR=new tn;function oR(o,e){function i(y,x){y.matrixAutoUpdate===!0&&y.updateMatrix(),x.value.copy(y.matrix)}function s(y,x){x.color.getRGB(y.fogColor.value,K0(o)),x.isFog?(y.fogNear.value=x.near,y.fogFar.value=x.far):x.isFogExp2&&(y.fogDensity.value=x.density)}function l(y,x,G,P,L){x.isMeshBasicMaterial||x.isMeshLambertMaterial?u(y,x):x.isMeshToonMaterial?(u(y,x),S(y,x)):x.isMeshPhongMaterial?(u(y,x),v(y,x)):x.isMeshStandardMaterial?(u(y,x),A(y,x),x.isMeshPhysicalMaterial&&M(y,x,L)):x.isMeshMatcapMaterial?(u(y,x),R(y,x)):x.isMeshDepthMaterial?u(y,x):x.isMeshDistanceMaterial?(u(y,x),D(y,x)):x.isMeshNormalMaterial?u(y,x):x.isLineBasicMaterial?(h(y,x),x.isLineDashedMaterial&&d(y,x)):x.isPointsMaterial?p(y,x,G,P):x.isSpriteMaterial?m(y,x):x.isShadowMaterial?(y.color.value.copy(x.color),y.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function u(y,x){y.opacity.value=x.opacity,x.color&&y.diffuse.value.copy(x.color),x.emissive&&y.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(y.map.value=x.map,i(x.map,y.mapTransform)),x.alphaMap&&(y.alphaMap.value=x.alphaMap,i(x.alphaMap,y.alphaMapTransform)),x.bumpMap&&(y.bumpMap.value=x.bumpMap,i(x.bumpMap,y.bumpMapTransform),y.bumpScale.value=x.bumpScale,x.side===Wn&&(y.bumpScale.value*=-1)),x.normalMap&&(y.normalMap.value=x.normalMap,i(x.normalMap,y.normalMapTransform),y.normalScale.value.copy(x.normalScale),x.side===Wn&&y.normalScale.value.negate()),x.displacementMap&&(y.displacementMap.value=x.displacementMap,i(x.displacementMap,y.displacementMapTransform),y.displacementScale.value=x.displacementScale,y.displacementBias.value=x.displacementBias),x.emissiveMap&&(y.emissiveMap.value=x.emissiveMap,i(x.emissiveMap,y.emissiveMapTransform)),x.specularMap&&(y.specularMap.value=x.specularMap,i(x.specularMap,y.specularMapTransform)),x.alphaTest>0&&(y.alphaTest.value=x.alphaTest);const G=e.get(x),P=G.envMap,L=G.envMapRotation;P&&(y.envMap.value=P,As.copy(L),As.x*=-1,As.y*=-1,As.z*=-1,P.isCubeTexture&&P.isRenderTargetTexture===!1&&(As.y*=-1,As.z*=-1),y.envMapRotation.value.setFromMatrix4(rR.makeRotationFromEuler(As)),y.flipEnvMap.value=P.isCubeTexture&&P.isRenderTargetTexture===!1?-1:1,y.reflectivity.value=x.reflectivity,y.ior.value=x.ior,y.refractionRatio.value=x.refractionRatio),x.lightMap&&(y.lightMap.value=x.lightMap,y.lightMapIntensity.value=x.lightMapIntensity,i(x.lightMap,y.lightMapTransform)),x.aoMap&&(y.aoMap.value=x.aoMap,y.aoMapIntensity.value=x.aoMapIntensity,i(x.aoMap,y.aoMapTransform))}function h(y,x){y.diffuse.value.copy(x.color),y.opacity.value=x.opacity,x.map&&(y.map.value=x.map,i(x.map,y.mapTransform))}function d(y,x){y.dashSize.value=x.dashSize,y.totalSize.value=x.dashSize+x.gapSize,y.scale.value=x.scale}function p(y,x,G,P){y.diffuse.value.copy(x.color),y.opacity.value=x.opacity,y.size.value=x.size*G,y.scale.value=P*.5,x.map&&(y.map.value=x.map,i(x.map,y.uvTransform)),x.alphaMap&&(y.alphaMap.value=x.alphaMap,i(x.alphaMap,y.alphaMapTransform)),x.alphaTest>0&&(y.alphaTest.value=x.alphaTest)}function m(y,x){y.diffuse.value.copy(x.color),y.opacity.value=x.opacity,y.rotation.value=x.rotation,x.map&&(y.map.value=x.map,i(x.map,y.mapTransform)),x.alphaMap&&(y.alphaMap.value=x.alphaMap,i(x.alphaMap,y.alphaMapTransform)),x.alphaTest>0&&(y.alphaTest.value=x.alphaTest)}function v(y,x){y.specular.value.copy(x.specular),y.shininess.value=Math.max(x.shininess,1e-4)}function S(y,x){x.gradientMap&&(y.gradientMap.value=x.gradientMap)}function A(y,x){y.metalness.value=x.metalness,x.metalnessMap&&(y.metalnessMap.value=x.metalnessMap,i(x.metalnessMap,y.metalnessMapTransform)),y.roughness.value=x.roughness,x.roughnessMap&&(y.roughnessMap.value=x.roughnessMap,i(x.roughnessMap,y.roughnessMapTransform)),x.envMap&&(y.envMapIntensity.value=x.envMapIntensity)}function M(y,x,G){y.ior.value=x.ior,x.sheen>0&&(y.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),y.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(y.sheenColorMap.value=x.sheenColorMap,i(x.sheenColorMap,y.sheenColorMapTransform)),x.sheenRoughnessMap&&(y.sheenRoughnessMap.value=x.sheenRoughnessMap,i(x.sheenRoughnessMap,y.sheenRoughnessMapTransform))),x.clearcoat>0&&(y.clearcoat.value=x.clearcoat,y.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(y.clearcoatMap.value=x.clearcoatMap,i(x.clearcoatMap,y.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(y.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,i(x.clearcoatRoughnessMap,y.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(y.clearcoatNormalMap.value=x.clearcoatNormalMap,i(x.clearcoatNormalMap,y.clearcoatNormalMapTransform),y.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===Wn&&y.clearcoatNormalScale.value.negate())),x.dispersion>0&&(y.dispersion.value=x.dispersion),x.iridescence>0&&(y.iridescence.value=x.iridescence,y.iridescenceIOR.value=x.iridescenceIOR,y.iridescenceThicknessMinimum.value=x.iridescenceThicknessRange[0],y.iridescenceThicknessMaximum.value=x.iridescenceThicknessRange[1],x.iridescenceMap&&(y.iridescenceMap.value=x.iridescenceMap,i(x.iridescenceMap,y.iridescenceMapTransform)),x.iridescenceThicknessMap&&(y.iridescenceThicknessMap.value=x.iridescenceThicknessMap,i(x.iridescenceThicknessMap,y.iridescenceThicknessMapTransform))),x.transmission>0&&(y.transmission.value=x.transmission,y.transmissionSamplerMap.value=G.texture,y.transmissionSamplerSize.value.set(G.width,G.height),x.transmissionMap&&(y.transmissionMap.value=x.transmissionMap,i(x.transmissionMap,y.transmissionMapTransform)),y.thickness.value=x.thickness,x.thicknessMap&&(y.thicknessMap.value=x.thicknessMap,i(x.thicknessMap,y.thicknessMapTransform)),y.attenuationDistance.value=x.attenuationDistance,y.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(y.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(y.anisotropyMap.value=x.anisotropyMap,i(x.anisotropyMap,y.anisotropyMapTransform))),y.specularIntensity.value=x.specularIntensity,y.specularColor.value.copy(x.specularColor),x.specularColorMap&&(y.specularColorMap.value=x.specularColorMap,i(x.specularColorMap,y.specularColorMapTransform)),x.specularIntensityMap&&(y.specularIntensityMap.value=x.specularIntensityMap,i(x.specularIntensityMap,y.specularIntensityMapTransform))}function R(y,x){x.matcap&&(y.matcap.value=x.matcap)}function D(y,x){const G=e.get(x).light;y.referencePosition.value.setFromMatrixPosition(G.matrixWorld),y.nearDistance.value=G.shadow.camera.near,y.farDistance.value=G.shadow.camera.far}return{refreshFogUniforms:s,refreshMaterialUniforms:l}}function lR(o,e,i,s){let l={},u={},h=[];const d=o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS);function p(G,P){const L=P.program;s.uniformBlockBinding(G,L)}function m(G,P){let L=l[G.id];L===void 0&&(R(G),L=v(G),l[G.id]=L,G.addEventListener("dispose",y));const j=P.program;s.updateUBOMapping(G,j);const N=e.render.frame;u[G.id]!==N&&(A(G),u[G.id]=N)}function v(G){const P=S();G.__bindingPointIndex=P;const L=o.createBuffer(),j=G.__size,N=G.usage;return o.bindBuffer(o.UNIFORM_BUFFER,L),o.bufferData(o.UNIFORM_BUFFER,j,N),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,P,L),L}function S(){for(let G=0;G<d;G++)if(h.indexOf(G)===-1)return h.push(G),G;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function A(G){const P=l[G.id],L=G.uniforms,j=G.__cache;o.bindBuffer(o.UNIFORM_BUFFER,P);for(let N=0,F=L.length;N<F;N++){const X=Array.isArray(L[N])?L[N]:[L[N]];for(let U=0,w=X.length;U<w;U++){const V=X[U];if(M(V,N,U,j)===!0){const ot=V.__offset,tt=Array.isArray(V.value)?V.value:[V.value];let lt=0;for(let vt=0;vt<tt.length;vt++){const B=tt[vt],J=D(B);typeof B=="number"||typeof B=="boolean"?(V.__data[0]=B,o.bufferSubData(o.UNIFORM_BUFFER,ot+lt,V.__data)):B.isMatrix3?(V.__data[0]=B.elements[0],V.__data[1]=B.elements[1],V.__data[2]=B.elements[2],V.__data[3]=0,V.__data[4]=B.elements[3],V.__data[5]=B.elements[4],V.__data[6]=B.elements[5],V.__data[7]=0,V.__data[8]=B.elements[6],V.__data[9]=B.elements[7],V.__data[10]=B.elements[8],V.__data[11]=0):(B.toArray(V.__data,lt),lt+=J.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,ot,V.__data)}}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function M(G,P,L,j){const N=G.value,F=P+"_"+L;if(j[F]===void 0)return typeof N=="number"||typeof N=="boolean"?j[F]=N:j[F]=N.clone(),!0;{const X=j[F];if(typeof N=="number"||typeof N=="boolean"){if(X!==N)return j[F]=N,!0}else if(X.equals(N)===!1)return X.copy(N),!0}return!1}function R(G){const P=G.uniforms;let L=0;const j=16;for(let F=0,X=P.length;F<X;F++){const U=Array.isArray(P[F])?P[F]:[P[F]];for(let w=0,V=U.length;w<V;w++){const ot=U[w],tt=Array.isArray(ot.value)?ot.value:[ot.value];for(let lt=0,vt=tt.length;lt<vt;lt++){const B=tt[lt],J=D(B),W=L%j,mt=W%J.boundary,Mt=W+mt;L+=mt,Mt!==0&&j-Mt<J.storage&&(L+=j-Mt),ot.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),ot.__offset=L,L+=J.storage}}}const N=L%j;return N>0&&(L+=j-N),G.__size=L,G.__cache={},this}function D(G){const P={boundary:0,storage:0};return typeof G=="number"||typeof G=="boolean"?(P.boundary=4,P.storage=4):G.isVector2?(P.boundary=8,P.storage=8):G.isVector3||G.isColor?(P.boundary=16,P.storage=12):G.isVector4?(P.boundary=16,P.storage=16):G.isMatrix3?(P.boundary=48,P.storage=48):G.isMatrix4?(P.boundary=64,P.storage=64):G.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",G),P}function y(G){const P=G.target;P.removeEventListener("dispose",y);const L=h.indexOf(P.__bindingPointIndex);h.splice(L,1),o.deleteBuffer(l[P.id]),delete l[P.id],delete u[P.id]}function x(){for(const G in l)o.deleteBuffer(l[G]);h=[],l={},u={}}return{bind:p,update:m,dispose:x}}class cR{constructor(e={}){const{canvas:i=qy(),context:s=null,depth:l=!0,stencil:u=!1,alpha:h=!1,antialias:d=!1,premultipliedAlpha:p=!0,preserveDrawingBuffer:m=!1,powerPreference:v="default",failIfMajorPerformanceCaveat:S=!1,reverseDepthBuffer:A=!1}=e;this.isWebGLRenderer=!0;let M;if(s!==null){if(typeof WebGLRenderingContext<"u"&&s instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");M=s.getContextAttributes().alpha}else M=h;const R=new Uint32Array(4),D=new Int32Array(4);let y=null,x=null;const G=[],P=[];this.domElement=i,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ja,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const L=this;let j=!1;this._outputColorSpace=di;let N=0,F=0,X=null,U=-1,w=null;const V=new sn,ot=new sn;let tt=null;const lt=new Fe(0);let vt=0,B=i.width,J=i.height,W=1,mt=null,Mt=null;const z=new sn(0,0,B,J),$=new sn(0,0,B,J);let Et=!1;const Q=new J0;let ft=!1,Ct=!1;const Tt=new tn,Bt=new tn,Zt=new it,_t=new sn,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ze=!1;function ce(){return X===null?W:1}let C=s;function St(b,K){return i.getContext(b,K)}try{const b={alpha:!0,depth:l,stencil:u,antialias:d,premultipliedAlpha:p,preserveDrawingBuffer:m,powerPreference:v,failIfMajorPerformanceCaveat:S};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${Md}`),i.addEventListener("webglcontextlost",Gt,!1),i.addEventListener("webglcontextrestored",Rt,!1),i.addEventListener("webglcontextcreationerror",gt,!1),C===null){const K="webgl2";if(C=St(K,b),C===null)throw St(K)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Qt,fe,Dt,ae,jt,se,en,O,E,et,dt,At,ct,Wt,Lt,qt,Kt,yt,Ut,Yt,kt,Nt,re,k;function zt(){Qt=new S1(C),Qt.init(),Nt=new eR(C,Qt),fe=new h1(C,Qt,e,Nt),Dt=new $b(C,Qt),fe.reverseDepthBuffer&&A&&Dt.buffers.depth.setReversed(!0),ae=new M1(C),jt=new Hb,se=new tR(C,Qt,Dt,jt,fe,Nt,ae),en=new p1(L),O=new x1(L),E=new wM(C),re=new u1(C,E),et=new A1(C,E,ae,re),dt=new T1(C,et,E,ae),Ut=new E1(C,fe,se),qt=new d1(jt),At=new Gb(L,en,O,Qt,fe,re,qt),ct=new oR(L,jt),Wt=new kb,Lt=new Yb(Qt),yt=new c1(L,en,O,Dt,dt,M,p),Kt=new Zb(L,dt,fe),k=new lR(C,ae,fe,Dt),Yt=new f1(C,Qt,ae),kt=new y1(C,Qt,ae),ae.programs=At.programs,L.capabilities=fe,L.extensions=Qt,L.properties=jt,L.renderLists=Wt,L.shadowMap=Kt,L.state=Dt,L.info=ae}zt();const bt=new sR(L,C);this.xr=bt,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){const b=Qt.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Qt.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(b){b!==void 0&&(W=b,this.setSize(B,J,!1))},this.getSize=function(b){return b.set(B,J)},this.setSize=function(b,K,at=!0){if(bt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=b,J=K,i.width=Math.floor(b*W),i.height=Math.floor(K*W),at===!0&&(i.style.width=b+"px",i.style.height=K+"px"),this.setViewport(0,0,b,K)},this.getDrawingBufferSize=function(b){return b.set(B*W,J*W).floor()},this.setDrawingBufferSize=function(b,K,at){B=b,J=K,W=at,i.width=Math.floor(b*at),i.height=Math.floor(K*at),this.setViewport(0,0,b,K)},this.getCurrentViewport=function(b){return b.copy(V)},this.getViewport=function(b){return b.copy(z)},this.setViewport=function(b,K,at,st){b.isVector4?z.set(b.x,b.y,b.z,b.w):z.set(b,K,at,st),Dt.viewport(V.copy(z).multiplyScalar(W).round())},this.getScissor=function(b){return b.copy($)},this.setScissor=function(b,K,at,st){b.isVector4?$.set(b.x,b.y,b.z,b.w):$.set(b,K,at,st),Dt.scissor(ot.copy($).multiplyScalar(W).round())},this.getScissorTest=function(){return Et},this.setScissorTest=function(b){Dt.setScissorTest(Et=b)},this.setOpaqueSort=function(b){mt=b},this.setTransparentSort=function(b){Mt=b},this.getClearColor=function(b){return b.copy(yt.getClearColor())},this.setClearColor=function(){yt.setClearColor(...arguments)},this.getClearAlpha=function(){return yt.getClearAlpha()},this.setClearAlpha=function(){yt.setClearAlpha(...arguments)},this.clear=function(b=!0,K=!0,at=!0){let st=0;if(b){let q=!1;if(X!==null){const wt=X.texture.format;q=wt===wd||wt===Cd||wt===Rd}if(q){const wt=X.texture.type,Ot=wt===da||wt===Rs||wt===Io||wt===Go||wt===Td||wt===bd,It=yt.getClearColor(),Ft=yt.getClearAlpha(),ne=It.r,ie=It.g,Jt=It.b;Ot?(R[0]=ne,R[1]=ie,R[2]=Jt,R[3]=Ft,C.clearBufferuiv(C.COLOR,0,R)):(D[0]=ne,D[1]=ie,D[2]=Jt,D[3]=Ft,C.clearBufferiv(C.COLOR,0,D))}else st|=C.COLOR_BUFFER_BIT}K&&(st|=C.DEPTH_BUFFER_BIT),at&&(st|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear(st)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){i.removeEventListener("webglcontextlost",Gt,!1),i.removeEventListener("webglcontextrestored",Rt,!1),i.removeEventListener("webglcontextcreationerror",gt,!1),yt.dispose(),Wt.dispose(),Lt.dispose(),jt.dispose(),en.dispose(),O.dispose(),dt.dispose(),re.dispose(),k.dispose(),At.dispose(),bt.dispose(),bt.removeEventListener("sessionstart",Pr),bt.removeEventListener("sessionend",Br),wi.stop()};function Gt(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),j=!0}function Rt(){console.log("THREE.WebGLRenderer: Context Restored."),j=!1;const b=ae.autoReset,K=Kt.enabled,at=Kt.autoUpdate,st=Kt.needsUpdate,q=Kt.type;zt(),ae.autoReset=b,Kt.enabled=K,Kt.autoUpdate=at,Kt.needsUpdate=st,Kt.type=q}function gt(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Ht(b){const K=b.target;K.removeEventListener("dispose",Ht),oe(K)}function oe(b){Ie(b),jt.remove(b)}function Ie(b){const K=jt.get(b).programs;K!==void 0&&(K.forEach(function(at){At.releaseProgram(at)}),b.isShaderMaterial&&At.releaseShaderCache(b))}this.renderBufferDirect=function(b,K,at,st,q,wt){K===null&&(K=Se);const Ot=q.isMesh&&q.matrixWorld.determinant()<0,It=Ir(b,K,at,st,q);Dt.setMaterial(st,Ot);let Ft=at.index,ne=1;if(st.wireframe===!0){if(Ft=et.getWireframeAttribute(at),Ft===void 0)return;ne=2}const ie=at.drawRange,Jt=at.attributes.position;let ge=ie.start*ne,De=(ie.start+ie.count)*ne;wt!==null&&(ge=Math.max(ge,wt.start*ne),De=Math.min(De,(wt.start+wt.count)*ne)),Ft!==null?(ge=Math.max(ge,0),De=Math.min(De,Ft.count)):Jt!=null&&(ge=Math.max(ge,0),De=Math.min(De,Jt.count));const Xe=De-ge;if(Xe<0||Xe===1/0)return;re.setup(q,st,It,at,Ft);let Re,pe=Yt;if(Ft!==null&&(Re=E.get(Ft),pe=kt,pe.setIndex(Re)),q.isMesh)st.wireframe===!0?(Dt.setLineWidth(st.wireframeLinewidth*ce()),pe.setMode(C.LINES)):pe.setMode(C.TRIANGLES);else if(q.isLine){let te=st.linewidth;te===void 0&&(te=1),Dt.setLineWidth(te*ce()),q.isLineSegments?pe.setMode(C.LINES):q.isLineLoop?pe.setMode(C.LINE_LOOP):pe.setMode(C.LINE_STRIP)}else q.isPoints?pe.setMode(C.POINTS):q.isSprite&&pe.setMode(C.TRIANGLES);if(q.isBatchedMesh)if(q._multiDrawInstances!==null)Rr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),pe.renderMultiDrawInstances(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount,q._multiDrawInstances);else if(Qt.get("WEBGL_multi_draw"))pe.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const te=q._multiDrawStarts,We=q._multiDrawCounts,Me=q._multiDrawCount,Tn=Ft?E.get(Ft).bytesPerElement:1,vi=jt.get(st).currentProgram.getUniforms();for(let Un=0;Un<Me;Un++)vi.setValue(C,"_gl_DrawID",Un),pe.render(te[Un]/Tn,We[Un])}else if(q.isInstancedMesh)pe.renderInstances(ge,Xe,q.count);else if(at.isInstancedBufferGeometry){const te=at._maxInstanceCount!==void 0?at._maxInstanceCount:1/0,We=Math.min(at.instanceCount,te);pe.renderInstances(ge,Xe,We)}else pe.render(ge,Xe)};function we(b,K,at){b.transparent===!0&&b.side===Oi&&b.forceSinglePass===!1?(b.side=Wn,b.needsUpdate=!0,Je(b,K,at),b.side=Ya,b.needsUpdate=!0,Je(b,K,at),b.side=Oi):Je(b,K,at)}this.compile=function(b,K,at=null){at===null&&(at=b),x=Lt.get(at),x.init(K),P.push(x),at.traverseVisible(function(q){q.isLight&&q.layers.test(K.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),b!==at&&b.traverseVisible(function(q){q.isLight&&q.layers.test(K.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),x.setupLights();const st=new Set;return b.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const wt=q.material;if(wt)if(Array.isArray(wt))for(let Ot=0;Ot<wt.length;Ot++){const It=wt[Ot];we(It,at,q),st.add(It)}else we(wt,at,q),st.add(wt)}),x=P.pop(),st},this.compileAsync=function(b,K,at=null){const st=this.compile(b,K,at);return new Promise(q=>{function wt(){if(st.forEach(function(Ot){jt.get(Ot).currentProgram.isReady()&&st.delete(Ot)}),st.size===0){q(b);return}setTimeout(wt,10)}Qt.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let vn=null;function mi(b){vn&&vn(b)}function Pr(){wi.stop()}function Br(){wi.start()}const wi=new _0;wi.setAnimationLoop(mi),typeof self<"u"&&wi.setContext(self),this.setAnimationLoop=function(b){vn=b,bt.setAnimationLoop(b),b===null?wi.stop():wi.start()},bt.addEventListener("sessionstart",Pr),bt.addEventListener("sessionend",Br),this.render=function(b,K){if(K!==void 0&&K.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(j===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),K.parent===null&&K.matrixWorldAutoUpdate===!0&&K.updateMatrixWorld(),bt.enabled===!0&&bt.isPresenting===!0&&(bt.cameraAutoUpdate===!0&&bt.updateCamera(K),K=bt.getCamera()),b.isScene===!0&&b.onBeforeRender(L,b,K,X),x=Lt.get(b,P.length),x.init(K),P.push(x),Bt.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),Q.setFromProjectionMatrix(Bt),Ct=this.localClippingEnabled,ft=qt.init(this.clippingPlanes,Ct),y=Wt.get(b,G.length),y.init(),G.push(y),bt.enabled===!0&&bt.isPresenting===!0){const wt=L.xr.getDepthSensingMesh();wt!==null&&Ja(wt,K,-1/0,L.sortObjects)}Ja(b,K,0,L.sortObjects),y.finish(),L.sortObjects===!0&&y.sort(mt,Mt),ze=bt.enabled===!1||bt.isPresenting===!1||bt.hasDepthSensing()===!1,ze&&yt.addToRenderList(y,b),this.info.render.frame++,ft===!0&&qt.beginShadows();const at=x.state.shadowsArray;Kt.render(at,b,K),ft===!0&&qt.endShadows(),this.info.autoReset===!0&&this.info.reset();const st=y.opaque,q=y.transmissive;if(x.setupLights(),K.isArrayCamera){const wt=K.cameras;if(q.length>0)for(let Ot=0,It=wt.length;Ot<It;Ot++){const Ft=wt[Ot];Fr(st,q,b,Ft)}ze&&yt.render(b);for(let Ot=0,It=wt.length;Ot<It;Ot++){const Ft=wt[Ot];Ds(y,b,Ft,Ft.viewport)}}else q.length>0&&Fr(st,q,b,K),ze&&yt.render(b),Ds(y,b,K);X!==null&&F===0&&(se.updateMultisampleRenderTarget(X),se.updateRenderTargetMipmap(X)),b.isScene===!0&&b.onAfterRender(L,b,K),re.resetDefaultState(),U=-1,w=null,P.pop(),P.length>0?(x=P[P.length-1],ft===!0&&qt.setGlobalState(L.clippingPlanes,x.state.camera)):x=null,G.pop(),G.length>0?y=G[G.length-1]:y=null};function Ja(b,K,at,st){if(b.visible===!1)return;if(b.layers.test(K.layers)){if(b.isGroup)at=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(K);else if(b.isLight)x.pushLight(b),b.castShadow&&x.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||Q.intersectsSprite(b)){st&&_t.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Bt);const Ot=dt.update(b),It=b.material;It.visible&&y.push(b,Ot,It,at,_t.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||Q.intersectsObject(b))){const Ot=dt.update(b),It=b.material;if(st&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),_t.copy(b.boundingSphere.center)):(Ot.boundingSphere===null&&Ot.computeBoundingSphere(),_t.copy(Ot.boundingSphere.center)),_t.applyMatrix4(b.matrixWorld).applyMatrix4(Bt)),Array.isArray(It)){const Ft=Ot.groups;for(let ne=0,ie=Ft.length;ne<ie;ne++){const Jt=Ft[ne],ge=It[Jt.materialIndex];ge&&ge.visible&&y.push(b,Ot,ge,at,_t.z,Jt)}}else It.visible&&y.push(b,Ot,It,at,_t.z,null)}}const wt=b.children;for(let Ot=0,It=wt.length;Ot<It;Ot++)Ja(wt[Ot],K,at,st)}function Ds(b,K,at,st){const q=b.opaque,wt=b.transmissive,Ot=b.transparent;x.setupLightsView(at),ft===!0&&qt.setGlobalState(L.clippingPlanes,at),st&&Dt.viewport(V.copy(st)),q.length>0&&Za(q,K,at),wt.length>0&&Za(wt,K,at),Ot.length>0&&Za(Ot,K,at),Dt.buffers.depth.setTest(!0),Dt.buffers.depth.setMask(!0),Dt.buffers.color.setMask(!0),Dt.setPolygonOffset(!1)}function Fr(b,K,at,st){if((at.isScene===!0?at.overrideMaterial:null)!==null)return;x.state.transmissionRenderTarget[st.id]===void 0&&(x.state.transmissionRenderTarget[st.id]=new ws(1,1,{generateMipmaps:!0,type:Qt.has("EXT_color_buffer_half_float")||Qt.has("EXT_color_buffer_float")?qo:da,minFilter:qa,samples:4,stencilBuffer:u,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ne.workingColorSpace}));const wt=x.state.transmissionRenderTarget[st.id],Ot=st.viewport||V;wt.setSize(Ot.z*L.transmissionResolutionScale,Ot.w*L.transmissionResolutionScale);const It=L.getRenderTarget(),Ft=L.getActiveCubeFace(),ne=L.getActiveMipmapLevel();L.setRenderTarget(wt),L.getClearColor(lt),vt=L.getClearAlpha(),vt<1&&L.setClearColor(16777215,.5),L.clear(),ze&&yt.render(at);const ie=L.toneMapping;L.toneMapping=ja;const Jt=st.viewport;if(st.viewport!==void 0&&(st.viewport=void 0),x.setupLightsView(st),ft===!0&&qt.setGlobalState(L.clippingPlanes,st),Za(b,at,st),se.updateMultisampleRenderTarget(wt),se.updateRenderTargetMipmap(wt),Qt.has("WEBGL_multisampled_render_to_texture")===!1){let ge=!1;for(let De=0,Xe=K.length;De<Xe;De++){const Re=K[De],pe=Re.object,te=Re.geometry,We=Re.material,Me=Re.group;if(We.side===Oi&&pe.layers.test(st.layers)){const Tn=We.side;We.side=Wn,We.needsUpdate=!0,gi(pe,at,st,te,We,Me),We.side=Tn,We.needsUpdate=!0,ge=!0}}ge===!0&&(se.updateMultisampleRenderTarget(wt),se.updateRenderTargetMipmap(wt))}L.setRenderTarget(It,Ft,ne),L.setClearColor(lt,vt),Jt!==void 0&&(st.viewport=Jt),L.toneMapping=ie}function Za(b,K,at){const st=K.isScene===!0?K.overrideMaterial:null;for(let q=0,wt=b.length;q<wt;q++){const Ot=b[q],It=Ot.object,Ft=Ot.geometry,ne=Ot.group;let ie=Ot.material;ie.allowOverride===!0&&st!==null&&(ie=st),It.layers.test(at.layers)&&gi(It,K,at,Ft,ie,ne)}}function gi(b,K,at,st,q,wt){b.onBeforeRender(L,K,at,st,q,wt),b.modelViewMatrix.multiplyMatrices(at.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),q.onBeforeRender(L,K,at,st,b,wt),q.transparent===!0&&q.side===Oi&&q.forceSinglePass===!1?(q.side=Wn,q.needsUpdate=!0,L.renderBufferDirect(at,K,st,q,b,wt),q.side=Ya,q.needsUpdate=!0,L.renderBufferDirect(at,K,st,q,b,wt),q.side=Oi):L.renderBufferDirect(at,K,st,q,b,wt),b.onAfterRender(L,K,at,st,q,wt)}function Je(b,K,at){K.isScene!==!0&&(K=Se);const st=jt.get(b),q=x.state.lights,wt=x.state.shadowsArray,Ot=q.state.version,It=At.getParameters(b,q.state,wt,K,at),Ft=At.getProgramCacheKey(It);let ne=st.programs;st.environment=b.isMeshStandardMaterial?K.environment:null,st.fog=K.fog,st.envMap=(b.isMeshStandardMaterial?O:en).get(b.envMap||st.environment),st.envMapRotation=st.environment!==null&&b.envMap===null?K.environmentRotation:b.envMapRotation,ne===void 0&&(b.addEventListener("dispose",Ht),ne=new Map,st.programs=ne);let ie=ne.get(Ft);if(ie!==void 0){if(st.currentProgram===ie&&st.lightsStateVersion===Ot)return Gi(b,It),ie}else It.uniforms=At.getUniforms(b),b.onBeforeCompile(It,L),ie=At.acquireProgram(It,Ft),ne.set(Ft,ie),st.uniforms=It.uniforms;const Jt=st.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Jt.clippingPlanes=qt.uniform),Gi(b,It),st.needsLights=kc(b),st.lightsStateVersion=Ot,st.needsLights&&(Jt.ambientLightColor.value=q.state.ambient,Jt.lightProbe.value=q.state.probe,Jt.directionalLights.value=q.state.directional,Jt.directionalLightShadows.value=q.state.directionalShadow,Jt.spotLights.value=q.state.spot,Jt.spotLightShadows.value=q.state.spotShadow,Jt.rectAreaLights.value=q.state.rectArea,Jt.ltc_1.value=q.state.rectAreaLTC1,Jt.ltc_2.value=q.state.rectAreaLTC2,Jt.pointLights.value=q.state.point,Jt.pointLightShadows.value=q.state.pointShadow,Jt.hemisphereLights.value=q.state.hemi,Jt.directionalShadowMap.value=q.state.directionalShadowMap,Jt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Jt.spotShadowMap.value=q.state.spotShadowMap,Jt.spotLightMatrix.value=q.state.spotLightMatrix,Jt.spotLightMap.value=q.state.spotLightMap,Jt.pointShadowMap.value=q.state.pointShadowMap,Jt.pointShadowMatrix.value=q.state.pointShadowMatrix),st.currentProgram=ie,st.uniformsList=null,ie}function xn(b){if(b.uniformsList===null){const K=b.currentProgram.getUniforms();b.uniformsList=Nc.seqWithValue(K.seq,b.uniforms)}return b.uniformsList}function Gi(b,K){const at=jt.get(b);at.outputColorSpace=K.outputColorSpace,at.batching=K.batching,at.batchingColor=K.batchingColor,at.instancing=K.instancing,at.instancingColor=K.instancingColor,at.instancingMorph=K.instancingMorph,at.skinning=K.skinning,at.morphTargets=K.morphTargets,at.morphNormals=K.morphNormals,at.morphColors=K.morphColors,at.morphTargetsCount=K.morphTargetsCount,at.numClippingPlanes=K.numClippingPlanes,at.numIntersection=K.numClipIntersection,at.vertexAlphas=K.vertexAlphas,at.vertexTangents=K.vertexTangents,at.toneMapping=K.toneMapping}function Ir(b,K,at,st,q){K.isScene!==!0&&(K=Se),se.resetTextureUnits();const wt=K.fog,Ot=st.isMeshStandardMaterial?K.environment:null,It=X===null?L.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:Cs,Ft=(st.isMeshStandardMaterial?O:en).get(st.envMap||Ot),ne=st.vertexColors===!0&&!!at.attributes.color&&at.attributes.color.itemSize===4,ie=!!at.attributes.tangent&&(!!st.normalMap||st.anisotropy>0),Jt=!!at.morphAttributes.position,ge=!!at.morphAttributes.normal,De=!!at.morphAttributes.color;let Xe=ja;st.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(Xe=L.toneMapping);const Re=at.morphAttributes.position||at.morphAttributes.normal||at.morphAttributes.color,pe=Re!==void 0?Re.length:0,te=jt.get(st),We=x.state.lights;if(ft===!0&&(Ct===!0||b!==w)){const Ze=b===w&&st.id===U;qt.setState(st,b,Ze)}let Me=!1;st.version===te.__version?(te.needsLights&&te.lightsStateVersion!==We.state.version||te.outputColorSpace!==It||q.isBatchedMesh&&te.batching===!1||!q.isBatchedMesh&&te.batching===!0||q.isBatchedMesh&&te.batchingColor===!0&&q.colorTexture===null||q.isBatchedMesh&&te.batchingColor===!1&&q.colorTexture!==null||q.isInstancedMesh&&te.instancing===!1||!q.isInstancedMesh&&te.instancing===!0||q.isSkinnedMesh&&te.skinning===!1||!q.isSkinnedMesh&&te.skinning===!0||q.isInstancedMesh&&te.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&te.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&te.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&te.instancingMorph===!1&&q.morphTexture!==null||te.envMap!==Ft||st.fog===!0&&te.fog!==wt||te.numClippingPlanes!==void 0&&(te.numClippingPlanes!==qt.numPlanes||te.numIntersection!==qt.numIntersection)||te.vertexAlphas!==ne||te.vertexTangents!==ie||te.morphTargets!==Jt||te.morphNormals!==ge||te.morphColors!==De||te.toneMapping!==Xe||te.morphTargetsCount!==pe)&&(Me=!0):(Me=!0,te.__version=st.version);let Tn=te.currentProgram;Me===!0&&(Tn=Je(st,K,q));let vi=!1,Un=!1,pn=!1;const Ge=Tn.getUniforms(),Ln=te.uniforms;if(Dt.useProgram(Tn.program)&&(vi=!0,Un=!0,pn=!0),st.id!==U&&(U=st.id,Un=!0),vi||w!==b){Dt.buffers.depth.getReversed()?(Tt.copy(b.projectionMatrix),jy(Tt),Wy(Tt),Ge.setValue(C,"projectionMatrix",Tt)):Ge.setValue(C,"projectionMatrix",b.projectionMatrix),Ge.setValue(C,"viewMatrix",b.matrixWorldInverse);const Sn=Ge.map.cameraPosition;Sn!==void 0&&Sn.setValue(C,Zt.setFromMatrixPosition(b.matrixWorld)),fe.logarithmicDepthBuffer&&Ge.setValue(C,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(st.isMeshPhongMaterial||st.isMeshToonMaterial||st.isMeshLambertMaterial||st.isMeshBasicMaterial||st.isMeshStandardMaterial||st.isShaderMaterial)&&Ge.setValue(C,"isOrthographic",b.isOrthographicCamera===!0),w!==b&&(w=b,Un=!0,pn=!0)}if(q.isSkinnedMesh){Ge.setOptional(C,q,"bindMatrix"),Ge.setOptional(C,q,"bindMatrixInverse");const Ze=q.skeleton;Ze&&(Ze.boneTexture===null&&Ze.computeBoneTexture(),Ge.setValue(C,"boneTexture",Ze.boneTexture,se))}q.isBatchedMesh&&(Ge.setOptional(C,q,"batchingTexture"),Ge.setValue(C,"batchingTexture",q._matricesTexture,se),Ge.setOptional(C,q,"batchingIdTexture"),Ge.setValue(C,"batchingIdTexture",q._indirectTexture,se),Ge.setOptional(C,q,"batchingColorTexture"),q._colorsTexture!==null&&Ge.setValue(C,"batchingColorTexture",q._colorsTexture,se));const bn=at.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&Ut.update(q,at,Tn),(Un||te.receiveShadow!==q.receiveShadow)&&(te.receiveShadow=q.receiveShadow,Ge.setValue(C,"receiveShadow",q.receiveShadow)),st.isMeshGouraudMaterial&&st.envMap!==null&&(Ln.envMap.value=Ft,Ln.flipEnvMap.value=Ft.isCubeTexture&&Ft.isRenderTargetTexture===!1?-1:1),st.isMeshStandardMaterial&&st.envMap===null&&K.environment!==null&&(Ln.envMapIntensity.value=K.environmentIntensity),Un&&(Ge.setValue(C,"toneMappingExposure",L.toneMappingExposure),te.needsLights&&Vc(Ln,pn),wt&&st.fog===!0&&ct.refreshFogUniforms(Ln,wt),ct.refreshMaterialUniforms(Ln,st,W,J,x.state.transmissionRenderTarget[b.id]),Nc.upload(C,xn(te),Ln,se)),st.isShaderMaterial&&st.uniformsNeedUpdate===!0&&(Nc.upload(C,xn(te),Ln,se),st.uniformsNeedUpdate=!1),st.isSpriteMaterial&&Ge.setValue(C,"center",q.center),Ge.setValue(C,"modelViewMatrix",q.modelViewMatrix),Ge.setValue(C,"normalMatrix",q.normalMatrix),Ge.setValue(C,"modelMatrix",q.matrixWorld),st.isShaderMaterial||st.isRawShaderMaterial){const Ze=st.uniformsGroups;for(let Sn=0,Us=Ze.length;Sn<Us;Sn++){const Fn=Ze[Sn];k.update(Fn,Tn),k.bind(Fn,Tn)}}return Tn}function Vc(b,K){b.ambientLightColor.needsUpdate=K,b.lightProbe.needsUpdate=K,b.directionalLights.needsUpdate=K,b.directionalLightShadows.needsUpdate=K,b.pointLights.needsUpdate=K,b.pointLightShadows.needsUpdate=K,b.spotLights.needsUpdate=K,b.spotLightShadows.needsUpdate=K,b.rectAreaLights.needsUpdate=K,b.hemisphereLights.needsUpdate=K}function kc(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return X},this.setRenderTargetTextures=function(b,K,at){const st=jt.get(b);st.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,st.__autoAllocateDepthBuffer===!1&&(st.__useRenderToTexture=!1),jt.get(b.texture).__webglTexture=K,jt.get(b.depthTexture).__webglTexture=st.__autoAllocateDepthBuffer?void 0:at,st.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,K){const at=jt.get(b);at.__webglFramebuffer=K,at.__useDefaultFramebuffer=K===void 0};const Ko=C.createFramebuffer();this.setRenderTarget=function(b,K=0,at=0){X=b,N=K,F=at;let st=!0,q=null,wt=!1,Ot=!1;if(b){const Ft=jt.get(b);if(Ft.__useDefaultFramebuffer!==void 0)Dt.bindFramebuffer(C.FRAMEBUFFER,null),st=!1;else if(Ft.__webglFramebuffer===void 0)se.setupRenderTarget(b);else if(Ft.__hasExternalTextures)se.rebindTextures(b,jt.get(b.texture).__webglTexture,jt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Jt=b.depthTexture;if(Ft.__boundDepthTexture!==Jt){if(Jt!==null&&jt.has(Jt)&&(b.width!==Jt.image.width||b.height!==Jt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");se.setupDepthRenderbuffer(b)}}const ne=b.texture;(ne.isData3DTexture||ne.isDataArrayTexture||ne.isCompressedArrayTexture)&&(Ot=!0);const ie=jt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(ie[K])?q=ie[K][at]:q=ie[K],wt=!0):b.samples>0&&se.useMultisampledRTT(b)===!1?q=jt.get(b).__webglMultisampledFramebuffer:Array.isArray(ie)?q=ie[at]:q=ie,V.copy(b.viewport),ot.copy(b.scissor),tt=b.scissorTest}else V.copy(z).multiplyScalar(W).floor(),ot.copy($).multiplyScalar(W).floor(),tt=Et;if(at!==0&&(q=Ko),Dt.bindFramebuffer(C.FRAMEBUFFER,q)&&st&&Dt.drawBuffers(b,q),Dt.viewport(V),Dt.scissor(ot),Dt.setScissorTest(tt),wt){const Ft=jt.get(b.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ft.__webglTexture,at)}else if(Ot){const Ft=jt.get(b.texture),ne=K;C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ft.__webglTexture,at,ne)}else if(b!==null&&at!==0){const Ft=jt.get(b.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,Ft.__webglTexture,at)}U=-1},this.readRenderTargetPixels=function(b,K,at,st,q,wt,Ot,It=0){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ft=jt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ot!==void 0&&(Ft=Ft[Ot]),Ft){Dt.bindFramebuffer(C.FRAMEBUFFER,Ft);try{const ne=b.textures[It],ie=ne.format,Jt=ne.type;if(!fe.textureFormatReadable(ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!fe.textureTypeReadable(Jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}K>=0&&K<=b.width-st&&at>=0&&at<=b.height-q&&(b.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+It),C.readPixels(K,at,st,q,Nt.convert(ie),Nt.convert(Jt),wt))}finally{const ne=X!==null?jt.get(X).__webglFramebuffer:null;Dt.bindFramebuffer(C.FRAMEBUFFER,ne)}}},this.readRenderTargetPixelsAsync=async function(b,K,at,st,q,wt,Ot,It=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ft=jt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ot!==void 0&&(Ft=Ft[Ot]),Ft)if(K>=0&&K<=b.width-st&&at>=0&&at<=b.height-q){Dt.bindFramebuffer(C.FRAMEBUFFER,Ft);const ne=b.textures[It],ie=ne.format,Jt=ne.type;if(!fe.textureFormatReadable(ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!fe.textureTypeReadable(Jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ge=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,ge),C.bufferData(C.PIXEL_PACK_BUFFER,wt.byteLength,C.STREAM_READ),b.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+It),C.readPixels(K,at,st,q,Nt.convert(ie),Nt.convert(Jt),0);const De=X!==null?jt.get(X).__webglFramebuffer:null;Dt.bindFramebuffer(C.FRAMEBUFFER,De);const Xe=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await Xy(C,Xe,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,ge),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,wt),C.deleteBuffer(ge),C.deleteSync(Xe),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,K=null,at=0){const st=Math.pow(2,-at),q=Math.floor(b.image.width*st),wt=Math.floor(b.image.height*st),Ot=K!==null?K.x:0,It=K!==null?K.y:0;se.setTexture2D(b,0),C.copyTexSubImage2D(C.TEXTURE_2D,at,0,0,Ot,It,q,wt),Dt.unbindTexture()};const _a=C.createFramebuffer(),Gr=C.createFramebuffer();this.copyTextureToTexture=function(b,K,at=null,st=null,q=0,wt=null){wt===null&&(q!==0?(Rr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),wt=q,q=0):wt=0);let Ot,It,Ft,ne,ie,Jt,ge,De,Xe;const Re=b.isCompressedTexture?b.mipmaps[wt]:b.image;if(at!==null)Ot=at.max.x-at.min.x,It=at.max.y-at.min.y,Ft=at.isBox3?at.max.z-at.min.z:1,ne=at.min.x,ie=at.min.y,Jt=at.isBox3?at.min.z:0;else{const bn=Math.pow(2,-q);Ot=Math.floor(Re.width*bn),It=Math.floor(Re.height*bn),b.isDataArrayTexture?Ft=Re.depth:b.isData3DTexture?Ft=Math.floor(Re.depth*bn):Ft=1,ne=0,ie=0,Jt=0}st!==null?(ge=st.x,De=st.y,Xe=st.z):(ge=0,De=0,Xe=0);const pe=Nt.convert(K.format),te=Nt.convert(K.type);let We;K.isData3DTexture?(se.setTexture3D(K,0),We=C.TEXTURE_3D):K.isDataArrayTexture||K.isCompressedArrayTexture?(se.setTexture2DArray(K,0),We=C.TEXTURE_2D_ARRAY):(se.setTexture2D(K,0),We=C.TEXTURE_2D),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,K.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,K.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,K.unpackAlignment);const Me=C.getParameter(C.UNPACK_ROW_LENGTH),Tn=C.getParameter(C.UNPACK_IMAGE_HEIGHT),vi=C.getParameter(C.UNPACK_SKIP_PIXELS),Un=C.getParameter(C.UNPACK_SKIP_ROWS),pn=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,Re.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Re.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,ne),C.pixelStorei(C.UNPACK_SKIP_ROWS,ie),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Jt);const Ge=b.isDataArrayTexture||b.isData3DTexture,Ln=K.isDataArrayTexture||K.isData3DTexture;if(b.isDepthTexture){const bn=jt.get(b),Ze=jt.get(K),Sn=jt.get(bn.__renderTarget),Us=jt.get(Ze.__renderTarget);Dt.bindFramebuffer(C.READ_FRAMEBUFFER,Sn.__webglFramebuffer),Dt.bindFramebuffer(C.DRAW_FRAMEBUFFER,Us.__webglFramebuffer);for(let Fn=0;Fn<Ft;Fn++)Ge&&(C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,jt.get(b).__webglTexture,q,Jt+Fn),C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,jt.get(K).__webglTexture,wt,Xe+Fn)),C.blitFramebuffer(ne,ie,Ot,It,ge,De,Ot,It,C.DEPTH_BUFFER_BIT,C.NEAREST);Dt.bindFramebuffer(C.READ_FRAMEBUFFER,null),Dt.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else if(q!==0||b.isRenderTargetTexture||jt.has(b)){const bn=jt.get(b),Ze=jt.get(K);Dt.bindFramebuffer(C.READ_FRAMEBUFFER,_a),Dt.bindFramebuffer(C.DRAW_FRAMEBUFFER,Gr);for(let Sn=0;Sn<Ft;Sn++)Ge?C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,bn.__webglTexture,q,Jt+Sn):C.framebufferTexture2D(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,bn.__webglTexture,q),Ln?C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ze.__webglTexture,wt,Xe+Sn):C.framebufferTexture2D(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,Ze.__webglTexture,wt),q!==0?C.blitFramebuffer(ne,ie,Ot,It,ge,De,Ot,It,C.COLOR_BUFFER_BIT,C.NEAREST):Ln?C.copyTexSubImage3D(We,wt,ge,De,Xe+Sn,ne,ie,Ot,It):C.copyTexSubImage2D(We,wt,ge,De,ne,ie,Ot,It);Dt.bindFramebuffer(C.READ_FRAMEBUFFER,null),Dt.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else Ln?b.isDataTexture||b.isData3DTexture?C.texSubImage3D(We,wt,ge,De,Xe,Ot,It,Ft,pe,te,Re.data):K.isCompressedArrayTexture?C.compressedTexSubImage3D(We,wt,ge,De,Xe,Ot,It,Ft,pe,Re.data):C.texSubImage3D(We,wt,ge,De,Xe,Ot,It,Ft,pe,te,Re):b.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,wt,ge,De,Ot,It,pe,te,Re.data):b.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,wt,ge,De,Re.width,Re.height,pe,Re.data):C.texSubImage2D(C.TEXTURE_2D,wt,ge,De,Ot,It,pe,te,Re);C.pixelStorei(C.UNPACK_ROW_LENGTH,Me),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Tn),C.pixelStorei(C.UNPACK_SKIP_PIXELS,vi),C.pixelStorei(C.UNPACK_SKIP_ROWS,Un),C.pixelStorei(C.UNPACK_SKIP_IMAGES,pn),wt===0&&K.generateMipmaps&&C.generateMipmap(We),Dt.unbindTexture()},this.copyTextureToTexture3D=function(b,K,at=null,st=null,q=0){return Rr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,K,at,st,q)},this.initRenderTarget=function(b){jt.get(b).__webglFramebuffer===void 0&&se.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?se.setTextureCube(b,0):b.isData3DTexture?se.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?se.setTexture2DArray(b,0):se.setTexture2D(b,0),Dt.unbindTexture()},this.resetState=function(){N=0,F=0,X=null,Dt.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return fa}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const i=this.getContext();i.drawingBufferColorSpace=Ne._getDrawingBufferColorSpace(e),i.unpackColorSpace=Ne._getUnpackColorSpace()}}const Bc=2.5,b0=Bc/1.6,uR=24,ix=(o,e,i)=>Math.min(i,Math.max(e,o)),Rc=(o,e,i)=>{const s=ix((i-o)/(e-o),0,1);return s*s*(3-2*s)},fR=o=>1-Math.pow(1-o,4),hR=o=>o<.5?4*o*o*o:1-Math.pow(-2*o+2,3)/2,Hc=o=>{const e=parseInt(o.slice(1),16);return new it((e>>16&255)/255,(e>>8&255)/255,(e&255)/255)},Sd=Hc("#060607"),dR=Hc("#EDEBE6"),pR=`uniform float uBend;
uniform float uHover;
uniform float uDent;
uniform vec2 uSize;
uniform vec4 uSheet;
uniform vec3 uSheetK;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
varying vec3 vTx;
varying vec3 vTy;
varying float vFx;
const float PI_ = 3.14159265;
float shQ(float wx) { return wx / max(uSheet.x, 1e-4) * 1.15 - 0.2; }
float shS(float q) { return sin(PI_ * q) * exp(-q * q); }
float shD(float q) { return (PI_ * cos(PI_ * q) - 2.0 * q * sin(PI_ * q)) * exp(-q * q); }
void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vec3 tx = vec3(1.0, 0.0, 0.0);
  if (uBend > 0.0001) {
    float p = pos.x * uBend;
    float s = sin(p);
    float c = cos(p);
    pos.x = s / uBend;
    pos.z = (1.0 - c) / uBend;
    nrm = vec3(-s, 0.0, c);
    tx = vec3(c, 0.0, s);
  }
  if (uHover * uDent > 0.0001) {
    vec2 q = uv * 2.0 - 1.0;
    pos.z -= uHover * uDent * uSize.y * (1.0 - q.x * q.x) * (1.0 - q.y * q.y);
  }
  vN = normalize(mat3(modelMatrix) * nrm);
  vTx = normalize(mat3(modelMatrix) * tx);
  vTy = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
  vec4 w = modelMatrix * vec4(pos, 1.0);
  vFx = w.x;
  if (uSheet.y > 0.0001 && uSheetK.z > 0.001) {
    float qe = w.x / max(uSheet.x, 1e-4);
    float a = -0.16 * shD(shQ(w.x)) / PI_ * uSheetK.z + uSheetK.x * uSheet.z * smoothstep(0.3, 0.9, abs(qe)) * sign(qe) * uSheetK.z;
    if (abs(a) > 1e-4) {
      float zz = w.z - uSheet.w;
      float yy = w.y;
      float s2 = sin(a);
      float c2 = cos(a);
      w.y = yy * c2 - zz * s2;
      w.z = uSheet.w + yy * s2 + zz * c2;
    }
    w.z += -uSheet.y * shS(shQ(w.x)) * uSheetK.z;
    float m = 1.0 - smoothstep(-1.0, 0.3, qe);
    w.y += 0.1 * uSheet.x * uSheet.z * uSheetK.y * m * uSheetK.z;
    w.z += 0.2 * uSheet.x * uSheet.z * uSheetK.y * m * uSheetK.z;
  }
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,mR=`
uniform sampler2D map;
uniform vec3 uBack;
uniform vec3 uFog;
uniform vec3 uCore;
uniform vec3 uLit;
uniform vec2 uSize;
uniform float uFogAmt;
uniform float uAlpha;
uniform float uLoaded;
uniform float uEdgeAmt;
uniform float uFresAmt;
uniform float uRadius;
uniform float uMediaPad;
uniform vec2 uMediaScale;
uniform vec4 uMotion;
uniform float uHover;
uniform float uDent;
uniform float uGlint;
uniform float uGlintAmt;
uniform float uSpecAmt;
uniform float uGloss;
uniform vec4 uSheet;
uniform vec3 uSheetK;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
varying vec3 vTx;
varying vec3 vTy;
varying float vFx;
void main() {
  vec2 q = (vUv - 0.5) * uSize;
  float rad = max(uRadius, 0.001);
  vec2 b = uSize * 0.5 - rad;
  vec2 e = abs(q) - b;
  float d = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - rad;
  float aa = max(fwidth(d) * 1.2, 1e-4);
  float m = 1.0 - smoothstep(-aa, aa, d);
  if (m < 0.002) discard;
  vec3 V = normalize(cameraPosition - vW);
  vec3 N = normalize(vN);
  vec3 col;
  if (gl_FrontFacing) {
    vec2 pUv = vUv;
    float mIn = 1.0;
    if (uMediaPad > 0.001) {
      vec2 pIn = max(uSize - vec2(uMediaPad * 2.0), vec2(0.05));
      float radIn = max(rad - uMediaPad * 0.45, 0.01);
      vec2 bIn = pIn * 0.5 - radIn;
      vec2 eIn = abs(q) - bIn;
      float dIn = length(max(eIn, 0.0)) + min(max(eIn.x, eIn.y), 0.0) - radIn;
      mIn = 1.0 - smoothstep(-aa, aa, dIn);
      pUv = q / pIn + 0.5;
    }
    vec2 mUv = (pUv - 0.5) * uMediaScale + 0.5;
    if (uMotion.x > 1.001) {
      mUv = (mUv - 0.5) / uMotion.x + 0.5 + uMotion.yz;
    }
    mUv = clamp(mUv, 0.001, 0.999);
    vec3 texCol = mix(uBack, texture2D(map, mUv).rgb, uLoaded);
    col = mix(uBack, texCol, mIn);
  } else {
    col = uBack * 0.58;
    N = -N;
  }
  if (gl_FrontFacing) {
    float da = uHover * uDent;
    if (da > 0.0001) {
      vec2 qd = vUv * 2.0 - 1.0;
      float dzdx = 4.0 * da * uSize.y * qd.x * (1.0 - qd.y * qd.y) / uSize.x;
      float dzdy = 4.0 * da * qd.y * (1.0 - qd.x * qd.x);
      N = normalize(N - dzdx * vTx - dzdy * vTy);
    }
    if (uSheet.y > 0.0001 && uSheetK.z > 0.001) {
      float qq = vFx / max(uSheet.x, 1e-4) * 1.15 - 0.2;
      float sl = (3.14159265 * cos(3.14159265 * qq) - 2.0 * qq * sin(3.14159265 * qq)) * exp(-qq * qq);
      N = normalize(N + vec3(uSheet.y * sl * 1.15 / max(uSheet.x, 1e-4) * uSheetK.z, 0.0, 0.0));
    }
  }
  float facing = clamp(dot(N, V), 0.0, 1.0);
  vec3 L = normalize(uCore - vW);
  float lam = max(dot(N, L), 0.0);
  float edge = smoothstep(-0.05, 0.0, d);
  float fres = pow(1.0 - facing, 3.0);
  col *= 0.84 + 0.16 * facing;
  col += uLit * (edge * uEdgeAmt + fres * uFresAmt) * (0.35 + lam);
  if (uSpecAmt > 0.001 && gl_FrontFacing) {
    vec3 Ld = normalize(vec3(-0.4, 0.5, 1.0));
    float dif = dot(N, Ld) * 0.5 + 0.5;
    col *= 1.0 - 0.12 * (1.0 - dif) * (uSpecAmt / 0.35);
    vec3 Hh = normalize(Ld + V);
    col += pow(max(dot(N, Hh), 0.0), uGloss) * uSpecAmt;
  }
  if (uGlintAmt > 0.001) {
    float gg = vUv.x * 0.85 + vUv.y * 0.4 - uGlint;
    col += uLit * uGlintAmt * exp(-gg * gg * 60.0) * step(-0.4, uGlint) * step(uGlint, 1.6);
  }
  col = mix(col, uFog, clamp(uFogAmt, 0.0, 1.0));
  gl_FragColor = vec4(col, m * uAlpha);
}`,gR=`
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,vR=`
uniform vec2 uRes;
uniform vec2 uCore;
uniform vec3 uBg;
uniform vec3 uAccent;
uniform float uDark;
uniform float uTime;
uniform float uSpin;
uniform float uTravel;
uniform float uDim;
uniform float uRayAmt;
uniform float uRingAmt;
uniform float uHaloAmt;
uniform float uCoreAmt;
uniform float uVigAmt;
uniform float uGrainAmt;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - uCore) / uRes.y;
  float r = length(p);
  float vig = 1.0;
  if (uVigAmt > 0.001) {
    vec2 uv = frag / uRes;
    vig = mix(1.0, smoothstep(1.3, 0.15, length((uv - 0.5) * vec2(uRes.x / uRes.y, 1.0))), uVigAmt);
  }
  float rays = 0.0;
  if (uRayAmt > 0.001) {
    float a = atan(p.y, p.x);
    float rawR = (0.5 + 0.5 * sin(a * 9.0 + uSpin * 2.0)) * (0.5 + 0.5 * sin(a * 23.0 - uSpin * 3.0 + 1.7));
    rays = pow(rawR, 3.0) * exp(-r * 2.4) * smoothstep(0.0, 0.14, r) * uRayAmt;
  }
  float ring = 0.0;
  if (uRingAmt > 0.001) {
    float rawG = 1.0 - abs(fract(log(r + 0.001) * 2.4 - uTravel) - 0.5) * 2.0;
    ring = pow(rawG, 22.0) * smoothstep(0.06, 0.35, r) * exp(-r * 1.1) * uRingAmt;
  }
  float halo = uHaloAmt > 0.001 ? exp(-r * 5.2) * uHaloAmt : 0.0;
  float core = uCoreAmt > 0.001 ? exp(-r * r * 260.0) * uCoreAmt : 0.0;
  vec3 tint = mix(vec3(1.0, 0.96, 0.95), uAccent, 0.5);
  vec3 col = uBg;
  if (uDark > 0.5) {
    col *= mix(0.5, 1.0, vig);
    col += tint * (halo * 0.26 + rays * 0.15) + vec3(1.0) * ring * 0.04;
    col += vec3(1.0, 0.97, 0.96) * core * 0.72;
    col *= 1.0 - uDim * 0.6;
  } else {
    col *= mix(0.9, 1.0, vig);
    col = mix(col, mix(vec3(1.0), uAccent, 0.2), halo * 0.3);
    col += vec3(1.0) * (rays * 0.09 + core * 0.3) - vec3(0.025) * ring;
    col = mix(col, mix(uBg * 0.96, vec3(0.955, 0.95, 0.94), 0.15), uDim * 0.55);
  }
  if (uGrainAmt > 0.001) {
    col += (hash(frag + fract(uTime) * 97.0) - 0.5) * (uDark > 0.5 ? 0.04 : 0.028) * uGrainAmt;
  }
  gl_FragColor = vec4(col, 1.0);
}`;const FV=["uniform float uRun;","uniform float uZ0;","varying vec2 vUv;","varying vec3 vWorld;","varying float vFar;","void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;vFar=(uZ0-w.z)/uRun;gl_Position=projectionMatrix*viewMatrix*w;}"].join("\n"),FF=["uniform vec3 uC0;","uniform vec3 uLine;","uniform float uAlpha;","uniform float uGrid;","uniform float uDark;","uniform float uReflA;","uniform float uReflSpread;","uniform float uReflLX;","uniform vec2 uGridF;","uniform sampler2D uRefl;","uniform mat4 uReflVP;","varying vec2 vUv;","varying vec3 vWorld;","varying float vFar;","void main(){","float fade=1.0-smoothstep(0.2,0.95,vFar);","float contact=exp(-abs(vFar)*14.0);","vec3 col=uC0*(1.0-contact*(uDark>0.5?0.55:0.10));","vec2 g=vec2(vUv.x*uGridF.x,vFar*uGridF.y);","vec2 gf=abs(fract(g)-0.5);","vec2 gw=fwidth(g)*1.5;","vec2 lines=vec2(1.0)-smoothstep(vec2(0.0),gw,gf);","float line=max(lines.x,lines.y);","col=mix(col,uLine,line*uGrid*fade);","if(uReflA>0.001){","vec3 wp=vWorld;","wp.x-=(vWorld.x-uReflLX)*uReflSpread*abs(vFar);","vec4 rp=uReflVP*vec4(wp,1.0);","vec2 ruv=(rp.xy/max(rp.w,0.0001))*0.5+0.5;","vec2 soft=smoothstep(vec2(0.0),vec2(0.1),ruv)*(vec2(1.0)-smoothstep(vec2(0.9),vec2(1.0),ruv));","float ok=soft.x*soft.y;","vec3 refl=texture2D(uRefl,ruv).rgb;","float fall=exp(-((vFar>0.0)?vFar*6.0:-vFar*2.2));","col=mix(col,refl,clamp(line*uReflA*fall*ok*fade*(uDark>0.5?0.9:0.55),0.0,1.0));","}","gl_FragColor=vec4(col,uAlpha*fade);","}"].join("\n"),CF=["uniform sampler2D uTex;","uniform vec2 uRes;","uniform float uDark;","uniform float uTime;","uniform float uGrainAmt;","float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}","void main(){","vec3 c=texture2D(uTex,gl_FragCoord.xy/uRes).rgb;","if(uGrainAmt>0.001){c+=(hash(gl_FragCoord.xy+fract(uTime)*97.0)-0.5)*(uDark>0.5?0.04:0.028)*uGrainAmt;}","gl_FragColor=vec4(c,1.0);","}"].join("\n"),PF=["uniform sampler2D uScene;","uniform sampler2D uTrail;","uniform vec2 uRes;","uniform vec2 uTexel;","uniform vec2 uEdge;","uniform vec2 uRimC;","uniform float uAsp;","uniform float uWarp;","uniform float uShade;","uniform float uWake;","uniform float uRimP;","uniform float uRimAmt;","uniform float uDark;","uniform float uPx;","void main(){","vec2 vUv=gl_FragCoord.xy/uRes;","vec3 base=texture2D(uScene,vUv).rgb;","vec3 col=base;","if(uWake>0.5){","vec2 e=uTexel*1.5;","vec2 g=vec2(texture2D(uTrail,vUv+vec2(e.x,0.0)).r-texture2D(uTrail,vUv-vec2(e.x,0.0)).r,texture2D(uTrail,vUv+vec2(0.0,e.y)).r-texture2D(uTrail,vUv-vec2(0.0,e.y)).r)*1.5;","vec2 pw=vec2(vUv.x-0.5,(vUv.y-0.5)/uAsp);","float edge=1.0-smoothstep(uEdge.x,uEdge.y,length(pw));","vec2 off=g*uWarp*edge;","vec3 warped=texture2D(uScene,clamp(vUv+off,0.0,1.0)).rgb;","float m=smoothstep(0.0,0.002,length(off));","float shade=dot(-g,normalize(vec2(-0.3,1.0)))*uShade*edge;","float lum=dot(warped,vec3(0.2126,0.7152,0.0722));","float head=1.0-smoothstep(0.7,0.95,lum);","warped*=1.0+clamp(shade,-0.5,0.5)*head;","col=mix(base,warped,m);","}","if(uRimAmt>0.001&&uRimP>0.001&&uRimP<0.999){","vec2 qs=vUv-uRimC;","float t=length(vec2(qs.x,qs.y/uAsp));","float R=uRimP*0.95;","float d=t-R;","float w=max(0.004,1.5*uPx);","vec3 gl=vec3(exp(-((d-w)*(d-w))/(w*w)),exp(-(d*d)/(w*w)),exp(-((d+w)*(d+w))/(w*w)))*uRimAmt*sin(3.14159265*uRimP)*0.55;","col+=(uDark>0.5?1.0:-0.6)*gl;","}","gl_FragColor=vec4(col,1.0);","}"].join("\n");class xR{constructor(e,i,s,tx=null){this.k=-1,this.hover=0,this.glint=2,this.alpha=0,this.ov=0,this.from=0,this.to=0,this.t=1,this.roll=1;const l=new Wo(Bc,b0,uR,1);if(tx){this.tex=tx}else{this.tex=new yM(e),this.tex.colorSpace=ca,this.tex.anisotropy=s,this.tex.minFilter=qa}const h=new Ii({vertexShader:pR,fragmentShader:mR,transparent:!0,side:Oi,forceSinglePass:((typeof window<"u"&&window.__VORTEX_CONFIG__&&typeof window.__VORTEX_CONFIG__.forceSinglePass==="boolean")?window.__VORTEX_CONFIG__.forceSinglePass:!0),uniforms:{map:{value:this.tex},uBack:{value:Hc(i)},uFog:{value:Sd.clone()},uCore:{value:new it},uLit:{value:new it(1,1,1)},uSize:{value:new xe(Bc,b0)},uFogAmt:{value:0},uAlpha:{value:1},uLoaded:{value:0},uBend:{value:0},uEdgeAmt:{value:.3},uFresAmt:{value:.22},uRadius:{value:.085},uMediaPad:{value:0},uMediaScale:{value:new xe(1,1)},uMotion:{value:new sn(1,0,0,0)},uHover:{value:0},uDent:{value:0},uGlint:{value:2},uGlintAmt:{value:0},uSpecAmt:{value:0},uGloss:{value:32},uSheet:{value:new sn(0,0,0,0)},uSheetK:{value:new it(0,0,0)}}});this.mesh=new Ri(l,h),this.mesh.frustumCulled=!1}bend(e){Math.abs(e-this.k)<1e-4||(this.k=e,this.mesh.material.uniforms.uBend.value=e)}}class SR{constructor(e,i){const cfg=(typeof window<"u"&&window.__VORTEX_CONFIG__)||{};this.host=e,this.scene=new vM,this.camera=new pi(52,1,.05,120),this.cards=[],this.projectCount=i.canvases.length,this.ray=new RM,this.raf=0,this.last=0,this.running=!1,this.visible=!0,this.portalVisible=!1,this.w=1,this.h=1,this.rig={axis:new xe,r:3,step:1,dz:2,z0:-5,tilt:.8,theta0:2.2,fov:52},this.target=0,this.disp=-5.5,this.warp=0,this.spin=0,this.travel=0,this.time=0,this.accent=new it(1,1,1),this.accentTo=new it(1,1,1),this.pointer=new xe,this.look=new xe,this.hovered=-1,this.openIdx=null,this.openMeshIdx=null,this.openAny=0,this.slot=null,this.m4=new tn,this.v1=new it,this.v2=new it,this.vx=new it,this.vy=new it,this.vn=new it,this.q1=new Wa,this.q2=new Wa,this.q3=new Wa,this.e1=new Fi,this.core=new it,this.darkColor=Hc(cfg.darkBg||"#060607"),this.lightColor=Hc(cfg.lightBg||"#EDEBE6"),this.frameColorDark=Hc(cfg.frameColorDark||"#262220"),this.frameColorLight=Hc(cfg.frameColorLight||"#EDEAE6"),this.restBend=typeof cfg.restBend==="number"?cfg.restBend:.42,this.edgeAmt=typeof cfg.edgeAmt==="number"?cfg.edgeAmt:.3,this.fresAmt=typeof cfg.fresAmt==="number"?cfg.fresAmt:.22,this.radius=typeof cfg.radius==="number"?cfg.radius:.085,this.mediaMode=cfg.mediaMode||"typographic",this.mediaPad=typeof cfg.mediaPad==="number"?cfg.mediaPad:(this.mediaMode==="video-framed"?.048:0),this.videoSpeed=typeof cfg.videoSpeed==="number"?cfg.videoSpeed:1,this.stageGeometry=typeof cfg.stageGeometry==="string"?cfg.stageGeometry:"spiral",this.scrollWarpAmt=+cfg.scrollWarpAmt||0,this.sheetDepth=+cfg.sheetDepth||0,this.twistAmt=+cfg.twistAmt||0,this.rearAmt=+cfg.rearAmt||0,this.hoverPush=typeof cfg.hoverPush==="number"?cfg.hoverPush:1,this.dentAmt=+cfg.dentAmt||0,this.glintAmt=+cfg.glintAmt||0,this.specAmt=+cfg.specAmt||0,this.gloss=+cfg.gloss||32,this.caseTiltAmt=+cfg.caseTiltAmt||0,this.forceSinglePass=cfg.forceSinglePass!==!1,this.floorAmt=+cfg.floorAmt||0,this.reflAmt=+cfg.reflAmt||0,this.cursorWakeAmt=+cfg.cursorWakeAmt||0,this.wipeGlintAmt=+cfg.wipeGlintAmt||0,this.idleSleep=!!cfg.idleSleep,this.lowResAtmo=!!cfg.lowResAtmo,this._dprMax=+cfg.dprMax||0,this.vel=0,this.lastInput=0,this._sig=0,this._wake=3,this._lastRender=0,this._rendered=!1,this._motionAnim=!1,this.stats={rendered:0,skipped:0,post:!1,floor:!1,lowAtmo:!1,wake:!1,idleSleep:!!cfg.idleSleep},this.wk=null,this.floor=null,this.postMat=null,this.sync=()=>{const u=this.visible&&this.portalVisible&&document.visibilityState==="visible";u&&!this.running?(this.running=!0,this.last=performance.now(),this.raf=requestAnimationFrame(this.frame)):!u&&this.running&&(this.running=!1,cancelAnimationFrame(this.raf),this.mediaSlots?.forEach(sl=>{sl.videoEl&&!sl.videoEl.paused&&sl.videoEl.pause()}))},this.frame=u=>{if(!this.running)return;this.raf=requestAnimationFrame(this.frame);const h=Math.max(0,Math.min(.05,(u-this.last)/1e3));this.last=u,this.time+=h;const d=this.cards.length,pc=this.projectCount||8,p=this.rig,m=this.reduced;const dv0=this.disp;this.disp+=(this.target-this.disp)*(1-Math.exp(-h*(m?40:6)));{const Sv=h>0?(this.disp-dv0)/h:0,Aw=m?0:ix(Math.abs(Sv)*.32,0,1.3);this.warp+=(Aw*this.scrollWarpAmt-this.warp)*(1-Math.exp(-h*5)),this.vel+=((m?0:Math.abs(Math.tanh(Sv/7)))-this.vel)*(1-Math.exp(-h*7))}m||(this.spin+=h*.03*(1-this.openAny*.7)),this.travel=this.disp*.5+(m?0:this.time*.04);const M=this.openIdx===null?0:1;this.openAny+=(M-this.openAny)*(1-Math.exp(-h*5));const R=m?0:1;this.look.x+=(this.pointer.x*R-this.look.x)*(1-Math.exp(-h*3)),this.look.y+=(this.pointer.y*R-this.look.y)*(1-Math.exp(-h*3)),this.camera.rotation.set(this.look.y*.035,-this.look.x*.05,0),this.camera.updateMatrixWorld();const D=this.openIdx??((Math.round(this.disp)%pc+pc)%pc);this.accentTo.copy(this.colors[D]),this.accent.lerp(this.accentTo,1-Math.exp(-h*3)),this.core.set(p.axis.x,p.axis.y,p.z0-p.dz*12);const y=this.renderer.getPixelRatio();this.v1.copy(this.core).project(this.camera),this.bg.material.uniforms.uCore.value.set((this.v1.x+1)/2*this.w*y*this.atmoScale,(this.v1.y+1)/2*this.h*y*this.atmoScale);const x=this.bg.material.uniforms;x.uTime.value=this.time,x.uSpin.value=this.spin*2+this.disp*.15,x.uTravel.value=this.travel,x.uDim.value=this.openAny;let G=0,P=0,L=4;if(this.slot&&(this.openIdx!==null||this.openAny>.01)){const j=this.host.getBoundingClientRect(),N=this.slot.getBoundingClientRect(),F=Math.max(40,Math.min(N.width,N.height*1.6)),X=Math.tan(ky.degToRad(this.camera.fov/2));L=Bc*this.h/(2*F*X);const U=this.h/(2*L*X);G=(N.left-j.left+N.width/2-this.w/2)/U,P=-(N.top-j.top+N.height/2-this.h/2)/U,this._rimC=[(N.left-j.left+N.width/2)/this.w,1-(N.top-j.top+N.height/2)/this.h]}let visCount=0,maxBendK=0,anim=!1;const shW=Math.tan(ky.degToRad(this.camera.fov/2))*Math.abs(p.z0)*this.camera.aspect,shD=shW*this.sheetDepth*(1+1.1*this.vel);const visProj=new Set,isVidMode=this.mediaMode!=="typographic",spd=this.videoSpeed||1;for(let j=0;j<d;j++){const N=this.cards[j],F=N.mesh.material.uniforms;let X=((j-this.disp)%d+d)%d;X>(this.stageGeometry==="ribbon"?d/2:d-2.5)&&(X-=d);const U=p.theta0+X*p.step,w=p.z0-X*p.dz,V=Math.cos(U),ot=Math.sin(U);if(N.hover+=((this.hovered===j&&this.openIdx===null?1:0)-N.hover)*(1-Math.exp(-h*9)),this.hovered!==j&&N.hover<1e-3&&(N.hover=0),this._place(N,V,ot,w,X),N.t<1){N.t=Math.min(1,N.t+h/(m?.32:N.to>N.from?.95:.85));const Mt=N.to>N.from?hR(N.t):fR(N.t);N.ov=N.from+(N.to-N.from)*Mt}let tt=N.ov,lt=1;if(m&&N.t<1&&(tt=N.t<.5?N.from:N.to,lt=Math.abs(1-2*N.t)),tt>1e-4){this.v2.set(G,P,-L).applyMatrix4(this.camera.matrixWorld),(this.caseTiltAmt>.001&&!m?(this.e1.set(this.pointer.y*.1*this.caseTiltAmt,-this.pointer.x*.14*this.caseTiltAmt,0),this.q2.setFromEuler(this.e1).premultiply(this.camera.quaternion)):this.q2.copy(this.camera.quaternion)),this.v1.lerp(this.v2,tt);const Mt=Math.sin(Math.PI*tt)*(m?0:1);this.v2.set(0,0,1).applyQuaternion(this.camera.quaternion).multiplyScalar(Mt*.7),this.v1.add(this.v2),this.q1.slerp(this.q2,tt),this.q3.setFromAxisAngle(this.v2.set(0,0,1),Mt*.22*N.roll),this.q1.multiply(this.q3)}N.mesh.position.copy(this.v1),N.mesh.quaternion.copy(this.q1),N.mesh.scale.setScalar(1+N.hover*.035*this.hoverPush);const vt=this.restBend*(1+this.warp*.9)*(1-N.hover*.25);N.bend(vt*(1-Rc(.12,.85,tt)));const rbG=this.stageGeometry==="ribbon",B=rbG?Rc(2.2,4.2,Math.abs(X)):Rc(1.5,11,X),J=rbG?1-Rc(2.6,4.6,Math.abs(X)):Rc(-.95,-.25,X)*(1-B*.9)*(1-Rc(9.5,11,X)),W=1-this.openAny*(1-tt)*.6;N.alpha=(J+(1-J)*tt)*lt*W,F.uAlpha.value=N.alpha;F.uHover.value=N.hover,F.uDent.value=this.dentAmt,F.uSpecAmt.value=this.specAmt,F.uGloss.value=this.gloss,F.uGlintAmt.value=this.glintAmt,N.glint<1.6&&(N.glint+=h*2.2),F.uGlint.value=N.glint,F.uSheetK.value.set(this.twistAmt,this.rearAmt,(this.sheetDepth>0||this.twistAmt>0)?1-Rc(.12,.85,tt):0),F.uSheet.value.set(shW,shD,this.vel,p.z0);const mt=this.openAny*(1-tt)*.6;F.uFogAmt.value=Math.min(1,B*.35*(1-tt)+mt),F.uCore.value.copy(this.core),N.mesh.visible=N.alpha>.002,N.mesh.visible&&(visCount++,visProj.add(N.projectIdx),N.k>maxBendK&&(maxBendK=N.k));const sl=this.mediaSlots?.[N.projectIdx];if(isVidMode&&sl?.motion&&!sl.videoEl&&N.mesh.visible){const mt2=this.time*spd+N.projectIdx*1.15;anim=!0,F.uMotion.value.set(1.09+.03*Math.sin(mt2*.55),Math.sin(mt2*.42)*.024,Math.cos(mt2*.65)*.024,0)}else{F.uMotion.value.set(1,0,0,0)}N.mesh.renderOrder=tt>.001?5:0,N.mesh.material.depthTest=tt<.02}this._motionAnim=anim;let videoTextureCount=0;if(isVidMode&&this.mediaSlots){for(const sl of this.mediaSlots){sl.liveTex&&videoTextureCount++;const act=visProj.has(sl.idx)||this.openIdx===sl.idx;if(sl.videoEl){sl.videoEl.playbackRate=spd;if(act){sl.videoEl.paused&&sl.videoEl.play().catch(()=>{});if(sl.videoEl.readyState>=2&&sl.liveTex){if(sl.liveTex.image!==sl.videoEl)sl.liveTex.image=sl.videoEl;const va=(sl.videoEl.videoWidth&&sl.videoEl.videoHeight)?sl.videoEl.videoWidth/sl.videoEl.videoHeight:sl.aspect;Math.abs(va-sl.aspect)>.01&&(sl.aspect=va,this._syncMediaScale(sl.idx));if(sl.videoEl.currentTime!==sl.lastVideoTime){sl.lastVideoTime=sl.videoEl.currentTime,sl.liveTex.needsUpdate=!0}}}else{!sl.videoEl.paused&&sl.videoEl.pause()}}}}const hoveredCard=this.hovered>=0&&this.openIdx===null?this.cards[this.hovered]:null,openCard=this.openMeshIdx!==null?this.cards[this.openMeshIdx]:null;this.onFrame?.(this.disp,visCount,{warp:this.warp,maxBendK,hoveredScale:hoveredCard?hoveredCard.mesh.scale.x:1,openBendK:openCard?openCard.k:null,openCardCamQuatDot:openCard?Math.abs(openCard.mesh.quaternion.dot(this.camera.quaternion)):null,videoTextureCount,stats:this.stats}),this._renderFrame(h,u)},this.renderer=new cR({antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.outputColorSpace=Cs,this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35)),cfg.dprMax&&this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,Math.min(1.75,Math.max(1,+cfg.dprMax)))),this.renderer.domElement.setAttribute("aria-hidden","true"),e.appendChild(this.renderer.domElement),this.dark=i.dark,this.reduced=i.reduced,this.onFrame=i.onFrame,this.reduced&&(this.disp=0),this.colors=i.colors.map(Hc);const s=new Qa;s.setAttribute("position",new Ka([-1,-1,0,3,-1,0,-1,3,0],3)),this.bg=new Ri(s,new Ii({vertexShader:gR,fragmentShader:vR,depthTest:!1,depthWrite:!1,uniforms:{uRes:{value:new xe(1,1)},uCore:{value:new xe},uBg:{value:this.darkColor.clone()},uAccent:{value:this.accent},uDark:{value:1},uTime:{value:0},uSpin:{value:0},uTravel:{value:0},uDim:{value:0},uRayAmt:{value:typeof cfg.rayAmt==="number"?cfg.rayAmt:1},uRingAmt:{value:typeof cfg.ringAmt==="number"?cfg.ringAmt:1},uHaloAmt:{value:typeof cfg.haloAmt==="number"?cfg.haloAmt:1},uCoreAmt:{value:typeof cfg.coreAmt==="number"?cfg.coreAmt:1},uVigAmt:{value:typeof cfg.vigAmt==="number"?cfg.vigAmt:1},uGrainAmt:{value:typeof cfg.grainAmt==="number"?cfg.grainAmt:1}}})),this.bg.frustumCulled=!1,this.bg.renderOrder=-10,this.scene.add(this.bg);this.bgScene=new vM,this.atmoScale=1,this._atmoLow=!1;{const bu=this.bg.material.uniforms;this.compMat=new Ii({vertexShader:gR,fragmentShader:CF,depthTest:!1,depthWrite:!1,uniforms:{uTex:{value:null},uRes:{value:new xe(1,1)},uDark:bu.uDark,uTime:bu.uTime,uGrainAmt:bu.uGrainAmt}}),this.bgComp=new Ri(this.bg.geometry,this.compMat),this.bgComp.frustumCulled=!1,this.bgComp.renderOrder=-10,this.bgComp.visible=!1,this.scene.add(this.bgComp)}const l=Math.min(2,this.renderer.capabilities.getMaxAnisotropy()),ringCount=pcCount(i.canvases.length);this.maxAniso=l,this.mediaSlots=i.canvases.map((cv,idx)=>({idx,baseColor:Hc(i.colors[idx]),typoTex:null,videoEl:null,imgEl:null,liveTex:null,motion:!1,lastVideoTime:-1,aspect:Bc/b0}));for(let h=0;h<ringCount;h++){const idx=h%i.canvases.length,d=new xR(i.canvases[idx],i.colors[idx],l,this.mediaSlots[idx].typoTex);d.projectIdx=idx,this.mediaSlots[idx].typoTex||(this.mediaSlots[idx].typoTex=d.tex),d.mesh.material.uniforms.uEdgeAmt.value=this.edgeAmt,d.mesh.material.uniforms.uFresAmt.value=this.fresAmt,d.mesh.material.uniforms.uRadius.value=this.radius,d.mesh.material.uniforms.uMediaPad.value=this.mediaPad,this.cards.push(d),this.scene.add(d.mesh)}function pcCount(n){return n*2}this._syncFloor(),this.setTheme(this.dark),this.ro=new ResizeObserver(()=>this.resize()),this.ro.observe(e),this.io=new IntersectionObserver(([u])=>{this.visible=u.isIntersecting,this.sync()}),this.io.observe(e),document.addEventListener("visibilitychange",this.sync),this.resize(),(this.cursorWakeAmt>.001||this.wipeGlintAmt>.001)&&this._ensurePost(),this.sync()}get count(){return this.projectCount}wake(){this._wake=3,this.lastInput=performance.now()}_place(N,V,ot,w,X){const hp=this.hoverPush,p=this.rig;if(this.stageGeometry==="ribbon"){this.q1.identity(),this.v1.set(p.axis.x+X*p.stride,p.axis.y,p.z0+.5*N.hover*hp)}else{this.vn.set(-V,-ot,p.tilt*(1+N.hover*.35)).normalize(),this.vy.set(0,1,0).addScaledVector(this.vn,-this.vn.y).normalize(),this.vx.crossVectors(this.vy,this.vn),this.m4.makeBasis(this.vx,this.vy,this.vn),this.q1.setFromRotationMatrix(this.m4),this.v1.set(p.axis.x+p.r*V,p.axis.y+p.r*ot,w),this.v1.x-=V*.32*N.hover*hp,this.v1.y-=ot*.32*N.hover*hp,this.v1.z+=.3*N.hover*hp}}_applyDials(c){const n=(k,d)=>typeof c[k]==="number"?c[k]:d;let rs=!1;if(typeof c.stageGeometry==="string"&&c.stageGeometry!==this.stageGeometry)this.stageGeometry=c.stageGeometry,rs=!0;this.scrollWarpAmt=n("scrollWarpAmt",this.scrollWarpAmt),this.sheetDepth=n("sheetDepth",this.sheetDepth),this.twistAmt=n("twistAmt",this.twistAmt),this.rearAmt=n("rearAmt",this.rearAmt),this.hoverPush=n("hoverPush",this.hoverPush),this.dentAmt=n("dentAmt",this.dentAmt),this.glintAmt=n("glintAmt",this.glintAmt),this.specAmt=n("specAmt",this.specAmt),this.gloss=n("gloss",this.gloss),this.caseTiltAmt=n("caseTiltAmt",this.caseTiltAmt),this.floorAmt=n("floorAmt",this.floorAmt),this.reflAmt=n("reflAmt",this.reflAmt),this.cursorWakeAmt=n("cursorWakeAmt",this.cursorWakeAmt),this.wipeGlintAmt=n("wipeGlintAmt",this.wipeGlintAmt),typeof c.idleSleep==="boolean"&&(this.idleSleep=c.idleSleep),typeof c.lowResAtmo==="boolean"&&(this.lowResAtmo=c.lowResAtmo);if(typeof c.forceSinglePass==="boolean"){this.forceSinglePass=c.forceSinglePass;for(const k of this.cards)k.mesh.material.forceSinglePass=this.forceSinglePass}if(typeof c.dprMax==="number"&&c.dprMax!==this._dprMax){this._dprMax=c.dprMax,this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,Math.min(1.75,Math.max(1,c.dprMax)))),rs=!0}(this.cursorWakeAmt>.001||this.wipeGlintAmt>.001)&&this._ensurePost(),this._syncFloor(),rs&&this.resize(),this.wake()}_syncFloor(){const want=this.floorAmt>.001;want&&!this.floor&&this._buildFloor();if(this.floor){this.floor.visible=want,this.floorY=this.stageGeometry==="ribbon"?-b0/2-.16:-2.65,this.floor.position.y=this.floorY;const U=this.floor.material.uniforms;U.uAlpha.value=this.floorAmt,U.uReflA.value=this.reflAmt,this._themeFloor()}}_buildFloor(){const g=new Wo(48,40,1,1);g.rotateX(-Math.PI/2);const fy=-b0/2-.16,rt=new ws(2,2,{depthBuffer:!1});this.reflRT=rt,this.reflCam=new pi(70,1.6,.05,120),this.floorY=fy;const U={uC0:{value:new it},uLine:{value:new it},uAlpha:{value:0},uGrid:{value:.09},uDark:{value:1},uReflA:{value:0},uReflSpread:{value:.35},uReflLX:{value:0},uGridF:{value:new xe(114,48)},uRefl:{value:rt.texture},uReflVP:{value:new tn},uRun:{value:20},uZ0:{value:-6.2}};this.floor=new Ri(g,new Ii({vertexShader:FV,fragmentShader:FF,uniforms:U,transparent:!0,depthTest:!1,depthWrite:!1,side:Oi})),this.floor.frustumCulled=!1,this.floor.renderOrder=-5,this.floor.position.set(0,fy,-20.6),this.scene.add(this.floor),this._sizeRefl()}_themeFloor(){if(!this.floor)return;const U=this.floor.material.uniforms,d=this.dark;U.uC0.value.copy(d?this.darkColor:this.lightColor),U.uLine.value.copy(Hc(d?"#FAF9F6":"#2E2B28")),U.uDark.value=d?1:0,U.uGrid.value=d?.09:.11}_sizeRefl(){if(!this.reflRT)return;const u=this.renderer.getDrawingBufferSize(new xe);this.reflRT.setSize(Math.max(2,Math.round(u.x*.1)),Math.max(2,Math.round(u.y*.1))),this.reflCam.aspect=this.camera.aspect,this.reflCam.updateProjectionMatrix()}_renderReflection(){const r=this.renderer,p=this.rig,rc=this.reflCam,U=this.floor.material.uniforms;rc.position.set(0,2*this.floorY,0),rc.up.set(0,1,0),rc.lookAt(0,0,p.z0),rc.updateMatrixWorld(),U.uReflVP.value.multiplyMatrices(rc.projectionMatrix,rc.matrixWorldInverse);const fv=this.floor.visible,bv=this.bg.visible,cv=this.bgComp.visible;this.floor.visible=!1,this.bg.visible=!1,this.bgComp.visible=!1,r.setRenderTarget(this.reflRT),r.render(this.scene,rc),r.setRenderTarget(null),this.floor.visible=fv,this.bg.visible=bv,this.bgComp.visible=cv}_setAtmoMode(low){this._atmoLow=low,this.atmoScale=low?.25:1,this._wake=3;if(low){this.scene.remove(this.bg),this.bgScene.add(this.bg),this.bgComp.visible=!0}else{this.bgScene.remove(this.bg),this.scene.add(this.bg),this.bgComp.visible=!1}this._resizeAtmo()}_resizeAtmo(){const u=this.renderer.getDrawingBufferSize(new xe),bu=this.bg.material.uniforms;if(this.compMat.uniforms.uRes.value.copy(u),this._atmoLow){const w=Math.max(1,Math.round(u.x*.25)),hh=Math.max(1,Math.round(u.y*.25));this.bgRT?this.bgRT.setSize(w,hh):this.bgRT=new ws(w,hh,{depthBuffer:!1}),bu.uRes.value.set(w,hh),this.compMat.uniforms.uTex.value=this.bgRT.texture}else bu.uRes.value.copy(u)}_ensurePost(){if(this.postMat)return;const u=this.renderer.getDrawingBufferSize(new xe),W=64,H=36,data=new Uint8Array(W*H*4),tex=new Bn({data,width:H*0+W,height:H},U0,bs,bs,Pi,Pi,bi,da,1,"");tex.isDataTexture=!0,tex.generateMipmaps=!1,tex.flipY=!1,tex.unpackAlignment=1,tex.needsUpdate=!0,this.wk={W,H,f:new Float32Array(W*H),g:new Float32Array(W*H),data,tex,sx:.5,sy:.5,seen:!1,on:!1,max:0},this.postRT=new ws(u.x,u.y),this.postMat=new Ii({vertexShader:gR,fragmentShader:PF,depthTest:!1,depthWrite:!1,uniforms:{uScene:{value:this.postRT.texture},uTrail:{value:tex},uRes:{value:u.clone()},uTexel:{value:new xe(1/W,1/H)},uAsp:{value:this.w/this.h},uWarp:{value:0},uShade:{value:0},uEdge:{value:new xe(.22,.5)},uWake:{value:0},uRimP:{value:0},uRimAmt:{value:0},uRimC:{value:new xe(.5,.5)},uDark:{value:1},uPx:{value:1/Math.max(1,this.w)}}}),this.postScene=new vM;const m=new Ri(this.bg.geometry,this.postMat);m.frustumCulled=!1,this.postScene.add(m)}_sizePost(){const u=this.renderer.getDrawingBufferSize(new xe),pu=this.postMat.uniforms;this.postRT.setSize(u.x,u.y),pu.uRes.value.copy(u),pu.uAsp.value=this.w/this.h,pu.uPx.value=1/Math.max(1,this.w)}pointerLeave(){this.wk&&(this.wk.seen=!1)}_stepWake(h){const w=this.wk;if(!w||this.cursorWakeAmt<=.001)return;const tx=(this.pointer.x+1)/2,ty=(this.pointer.y+1)/2,asp=this.w/this.h,W=w.W,H=w.H,f=w.f,g=w.g;if(w.seen){const k=1-Math.exp(-7*h);w.sx+=(tx-w.sx)*k,w.sy+=(ty-w.sy)*k}let amp=0;if(w.seen){const d=Math.hypot(tx-w.sx,(ty-w.sy)/asp),p=Math.tanh(Math.max(0,d-.025)/.08);amp=p*p}if(amp<=.002&&w.max<.012){w.on&&(w.on=!1,w.max=0,w.f.fill(0),w.data.fill(0),w.tex.needsUpdate=!0);return}const dec=Math.exp(-4*h),dif=1-Math.exp(-40*h);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,c=f[i],n=(f[y*W+(x>0?x-1:x)]+f[y*W+(x<W-1?x+1:x)]+f[(y>0?y-1:y)*W+x]+f[(y<H-1?y+1:y)*W+x])*.25;g[i]=(c+(n-c)*dif)*dec}if(amp>.002){const r2=.0016,x0=Math.max(0,Math.floor((tx-.14)*W)),x1=Math.min(W-1,Math.ceil((tx+.14)*W)),y0=Math.max(0,Math.floor((ty-.14*asp)*H)),y1=Math.min(H-1,Math.ceil((ty+.14*asp)*H));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=(x+.5)/W-tx,dy=((y+.5)/H-ty)/asp;g[y*W+x]+=amp*Math.exp(-(dx*dx+dy*dy)/r2)}}let mx=0;const dt=w.data;for(let i=0;i<W*H;i++){const v=Math.min(1.5,g[i]);f[i]=v,v>mx&&(mx=v),dt[i*4]=Math.min(255,v/1.5*255)}w.max=mx,w.on=mx>.012,w.tex.needsUpdate=!0}_renderFrame(h,now){const r=this.renderer,x=this.bg.material.uniforms,st=this.stats;this._stepWake(h);const idle=now-this.lastInput>1500,eps=this.idleSleep&&idle?.035:5e-4;Math.abs(this.target-this.disp)<eps&&(this.disp=this.target);Math.abs(this.pointer.x-this.look.x)<(this.idleSleep&&idle?.03:5e-3)&&!this.reduced&&(this.look.x=this.pointer.x);Math.abs(this.pointer.y-this.look.y)<(this.idleSleep&&idle?.03:5e-3)&&!this.reduced&&(this.look.y=this.pointer.y);this.warp<(this.idleSleep&&idle?.04:5e-4)&&(this.warp=0);this.vel<(this.idleSleep&&idle?.04:5e-4)&&(this.vel=0);let sig=this.disp+this.look.x*2+this.look.y*2+this.openAny*4+this.warp*1.5+this.vel*1.5+this.target;for(const c of this.cards)sig+=c.hover+c.t*2+c.ov*3+(c.glint<1.6?c.glint*3:0);const changed=Math.abs(sig-this._sig)>5e-4||this._wake>0||!!(this.wk&&this.wk.on);this._sig=sig,this._wake>0&&this._wake--;const vid=!!(this.mediaSlots&&this.mediaSlots.some(sl=>sl.videoEl&&!sl.videoEl.paused)),td=this._motionAnim||vid||x.uRayAmt.value>.001||x.uRingAmt.value>.001||x.uGrainAmt.value>.001;st.idleSleep=this.idleSleep;if(this.idleSleep&&this._rendered&&!changed&&!vid&&(idle||!td)){st.skipped++;return}this._lastRender=now,this._rendered=!0,st.rendered++;const low=this.lowResAtmo&&(x.uRayAmt.value>.001||x.uRingAmt.value>.001);low!==this._atmoLow&&this._setAtmoMode(low),st.lowAtmo=low;if(low){const g0=x.uGrainAmt.value;x.uGrainAmt.value=0,r.setRenderTarget(this.bgRT),r.render(this.bgScene,this.camera),r.setRenderTarget(null),x.uGrainAmt.value=g0}const fl=!!(this.floor&&this.floor.visible);st.floor=fl;if(fl){this.floor.material.uniforms.uZ0.value=this.rig.z0,this.reflAmt>.001&&this._renderReflection()}const wakeOn=!!(this.cursorWakeAmt>.001&&this.wk&&this.wk.on),rim=this.wipeGlintAmt>.001&&this.openAny>.01&&this.openAny<.99;if(wakeOn||rim){this._ensurePost();const pu=this.postMat.uniforms,c=this._rimC||[.5,.5];pu.uWake.value=wakeOn?1:0,pu.uWarp.value=-.045*this.cursorWakeAmt,pu.uShade.value=-1.2*this.cursorWakeAmt,pu.uRimP.value=this.openAny,pu.uRimAmt.value=rim?this.wipeGlintAmt:0,pu.uRimC.value.set(c[0],c[1]),pu.uDark.value=this.dark?1:0,r.setRenderTarget(this.postRT),r.render(this.scene,this.camera),r.setRenderTarget(null),r.render(this.postScene,this.camera)}else r.render(this.scene,this.camera);st.post=wakeOn||rim,st.wake=wakeOn}getProjectIndex(e){return e>=0&&this.cards[e]?this.cards[e].projectIdx:-1}_syncMediaScale(idx){const sl=this.mediaSlots[idx];if(!sl)return;const caAsp=Bc/b0,sa=sl.aspect||caAsp,sx=sa>caAsp?caAsp/sa:1,sy=sa<caAsp?sa/caAsp:1;for(const c of this.cards)c.projectIdx===idx&&c.mesh.material.uniforms.uMediaScale.value.set(sx,sy)}setSlotMedia(idx,{imageUrl=null,motion=!1,videoEl=null,videoUrl=null,aspect=null}={}){const sl=this.mediaSlots?.[idx];if(!sl)return;sl.motion=Boolean(motion);if(videoUrl){if(!sl.videoEl){const v=document.createElement("video");v.muted=!0,v.loop=!0,v.playsInline=!0,v.crossOrigin="anonymous",v.preload="auto",sl.videoEl=v}sl.lastVideoTime=-1,sl.motion=!1,sl.videoEl.src=videoUrl,sl.videoEl.load(),sl.videoEl.play().catch(()=>{});if(!sl.liveTex){const tx=new Bn(sl.videoEl,U0,bs,bs,Pi,Pi,bi,da,this.maxAniso||1,ca);tx.generateMipmaps=!1,sl.liveTex=tx}else{sl.liveTex.minFilter=Pi,sl.liveTex.generateMipmaps=!1,sl.liveTex.image=sl.videoEl}}else if(videoEl){sl.videoEl=videoEl,sl.lastVideoTime=-1,sl.motion=!1;if(!sl.liveTex){const tx=new Bn(videoEl,U0,bs,bs,Pi,Pi,bi,da,this.maxAniso||1,ca);tx.generateMipmaps=!1,sl.liveTex=tx}}else if(imageUrl){sl.videoEl&&(sl.videoEl.pause(),sl.videoEl=null);const im=new Image;im.decoding="async",im.src=imageUrl,sl.imgEl=im;const tx=new Bn(im,U0,bs,bs,Pi,qa,bi,da,this.maxAniso||1,ca);tx.generateMipmaps=!0,sl.liveTex&&sl.liveTex.dispose(),sl.liveTex=tx,im.decode().then(()=>{const w0=im.naturalWidth,h0=im.naturalHeight,ia=(w0&&h0)?w0/h0:Bc/b0;if(w0&&h0&&Math.max(w0,h0)>1024){const sc=1024/Math.max(w0,h0),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(w0*sc)),cv.height=Math.max(1,Math.round(h0*sc)),cv.getContext("2d")?.drawImage(im,0,0,cv.width,cv.height),tx.image=cv}sl.aspect=aspect||ia,tx.needsUpdate=!0,this._syncMediaScale(idx),this.wake()}).catch(()=>{})}if(typeof aspect==="number"&&aspect>0)sl.aspect=aspect;this.applyMediaMode()}applyMediaMode(){this.wake();const isVid=this.mediaMode!=="typographic",pad=this.mediaMode==="video-framed"?Math.max(.02,this.mediaPad||.048):0,frameCol=this.dark?this.frameColorDark:this.frameColorLight;for(const c of this.cards){const sl=this.mediaSlots[c.projectIdx],u=c.mesh.material.uniforms,tex=isVid&&sl?.liveTex?sl.liveTex:sl?.typoTex||c.tex;u.map.value=tex,u.uMediaPad.value=isVid?pad:0,u.uBack.value.copy(isVid?frameCol:sl.baseColor),u.uEdgeAmt.value=this.edgeAmt,u.uFresAmt.value=this.fresAmt,u.uRadius.value=this.radius;if(isVid&&sl?.liveTex){u.uLoaded.value=1,this._syncMediaScale(c.projectIdx)}else{u.uMediaScale.value.set(1,1),u.uMotion.value.set(1,0,0,0)}}}setVisualConfig(cfg={}){if(cfg.darkBg)this.darkColor=Hc(cfg.darkBg);if(cfg.lightBg)this.lightColor=Hc(cfg.lightBg);if(cfg.frameColorDark)this.frameColorDark=Hc(cfg.frameColorDark);if(cfg.frameColorLight)this.frameColorLight=Hc(cfg.frameColorLight);if(typeof cfg.restBend==="number")this.restBend=cfg.restBend;if(typeof cfg.edgeAmt==="number")this.edgeAmt=cfg.edgeAmt;if(typeof cfg.fresAmt==="number")this.fresAmt=cfg.fresAmt;if(typeof cfg.radius==="number")this.radius=cfg.radius;if(typeof cfg.mediaPad==="number")this.mediaPad=cfg.mediaPad;if(typeof cfg.mediaMode==="string")this.mediaMode=cfg.mediaMode;if(typeof cfg.videoSpeed==="number")this.videoSpeed=cfg.videoSpeed;const u=this.bg.material.uniforms;if(typeof cfg.rayAmt==="number")u.uRayAmt.value=cfg.rayAmt;if(typeof cfg.ringAmt==="number")u.uRingAmt.value=cfg.ringAmt;if(typeof cfg.haloAmt==="number")u.uHaloAmt.value=cfg.haloAmt;if(typeof cfg.coreAmt==="number")u.uCoreAmt.value=cfg.coreAmt;if(typeof cfg.vigAmt==="number")u.uVigAmt.value=cfg.vigAmt;if(typeof cfg.grainAmt==="number")u.uGrainAmt.value=cfg.grainAmt;this._applyDials(cfg),this.setTheme(this.dark),this.applyMediaMode(),this.wake()}setTarget(e){Math.abs(e-this.target)>1e-6&&(this.target=e,this.wake())}setPointer(e,i){if(Math.abs(e-this.pointer.x)>1e-5||Math.abs(i-this.pointer.y)>1e-5){this.pointer.set(e,i),this.wk&&(this.wk.seen||(this.wk.sx=(e+1)/2,this.wk.sy=(i+1)/2),this.wk.seen=!0),this.wake()}}setHover(e){e!==this.hovered&&(this.hovered=e,e>=0&&!this.reduced&&this.glintAmt>0&&this.cards[e]&&(this.cards[e].glint=-.4),this.wake())}setSlot(e){this.slot=e}setReduced(e){this.reduced=e}setPortalVisible(e){const nxt=Boolean(e)||this.openIdx!==null;if(this.portalVisible!==nxt){this.portalVisible=nxt;if(nxt&&!this.running){this.renderer.render(this.scene,this.camera)}this.sync()}}setTheme(e){this.dark=e;const i=e?this.darkColor:this.lightColor;this.bg.material.uniforms.uBg.value.copy(i),this.bg.material.uniforms.uDark.value=e?1:0,this.renderer.setClearColor(new Fe(i.x,i.y,i.z),1),this._themeFloor(),this.wake();for(const s of this.cards){const u=s.mesh.material.uniforms;u.uFog.value.copy(i),u.uLit.value.set(...e?[1,.96,.95]:[1,1,1]),this.mediaMode!=="typographic"&&u.uBack.value.copy(e?this.frameColorDark:this.frameColorLight)}}refresh(e){this.wake();for(const i of this.cards)i.projectIdx===e&&(this.mediaSlots[e].typoTex.needsUpdate=!0,this.mediaMode==="typographic"&&(i.mesh.material.uniforms.uLoaded.value=1))}open(e){this.wake();const i=this.openMeshIdx;this.openIdx=e;const d=this.cards.length;let n=null;if(e!==null&&d>0){let best=1/0;for(let j=0;j<d;j++){if(this.cards[j].projectIdx!==e)continue;let x=((j-this.disp)%d+d)%d;x>d-2.5&&(x-=d);const sc=Math.abs(x)+(x<-.5?20:0);sc<best&&(best=sc,n=j)}}this.openMeshIdx=n;const s=(l,u)=>{l.from=l.ov,l.to=u,l.t=0,l.roll=Math.random()>.5?1:-1};i!==null&&i!==n&&this.cards[i]&&s(this.cards[i],0),n!==null&&i!==n&&this.cards[n]&&s(this.cards[n],1)}pick(e,i){const s=this.host.getBoundingClientRect(),l=new xe((e-s.left)/s.width*2-1,-((i-s.top)/s.height)*2+1);this.ray.setFromCamera(l,this.camera);const u=this.cards.filter(d=>d.alpha>.35).map(d=>d.mesh),h=this.ray.intersectObjects(u,!1)[0];return h?this.cards.findIndex(d=>d.mesh===h.object):-1}resize(){const e=Math.max(1,this.host.clientWidth),i=Math.max(1,this.host.clientHeight);this.w=e,this.h=i,this.renderer.setSize(e,i,!1);const s=e/i,l=s<.85;this.rig=this.stageGeometry==="ribbon"?l?{axis:new xe(0,0),r:0,step:1,dz:0,z0:-8,tilt:0,theta0:0,fov:62,stride:2.5}:{axis:new xe(0,0),r:0,step:1,dz:0,z0:-6.2,tilt:0,theta0:0,fov:50,stride:2.95}:l?{axis:new xe(.25,-1),r:2.45,step:.82,dz:1.4,z0:-6.4,tilt:.9,theta0:1.78,fov:64}:{axis:new xe(1,-.8),r:3.3,step:.8,dz:1.35,z0:-5.4,tilt:.7,theta0:2.3,fov:50},this.camera.fov=this.rig.fov,this.camera.aspect=s,this.camera.updateProjectionMatrix();const u=this.renderer.getDrawingBufferSize(new xe);this.bg.material.uniforms.uRes.value.copy(u),this._resizeAtmo(),this.floor&&this._sizeRefl(),this.postMat&&this._sizePost(),this.wake()}dispose(){this.reflRT&&this.reflRT.dispose(),this.postRT&&this.postRT.dispose(),this.bgRT&&this.bgRT.dispose(),this.running=!1,cancelAnimationFrame(this.raf),this.ro.disconnect(),this.io.disconnect(),document.removeEventListener("visibilitychange",this.sync);if(this.mediaSlots)for(const sl of this.mediaSlots){sl.videoEl&&(sl.videoEl.pause(),sl.videoEl.removeAttribute("src"),sl.videoEl.load()),sl.liveTex&&sl.liveTex.dispose()}for(const e of this.cards)e.mesh.geometry.dispose(),e.mesh.material.dispose(),e.tex.dispose();this.bg.geometry.dispose(),this.bg.material.dispose(),this.renderer.dispose(),this.renderer.domElement.remove()}}
const Dn=ni.length,Oo=o=>String(o).padStart(2,"0"),Er=(o,e,i)=>Math.min(i,Math.max(e,o)),R0=o=>(o%Dn+Dn)%Dn;
function ax(o){const[e,i]=ve.useState(()=>typeof matchMedia<"u"&&matchMedia(o).matches);return ve.useEffect(()=>{const s=matchMedia(o),l=()=>i(s.matches);return s.addEventListener("change",l),()=>s.removeEventListener("change",l)},[o]),e}
const C0="vx-theme";
function AR(){const cfg=(typeof window<"u"&&window.__VORTEX_CONFIG__)||{},o=cfg.defaultTheme||(ax("(prefers-color-scheme: dark)")?"dark":"light"),[e,i]=ve.useState(()=>{if(cfg.disableThemePersist)return cfg.defaultTheme||null;try{const u=localStorage.getItem(C0);return u==="light"||u==="dark"?u:null}catch{return null}}),s=e??o,setDir=ve.useCallback(v=>{const nxt=v==="dark"?"dark":"light";i(nxt);if(!cfg.disableThemePersist)try{localStorage.setItem(C0,nxt)}catch{}},[cfg.disableThemePersist]),toggle=ve.useCallback(()=>setDir(s==="dark"?"light":"dark"),[s,setDir]);return[s,toggle,setDir]}
async function yR(o){try{return await navigator.clipboard.writeText(o),!0}catch{const e=Object.assign(document.createElement("textarea"),{value:o});e.style.cssText="position:fixed;opacity:0",document.body.appendChild(e),e.select();let i=!1;try{i=document.execCommand("copy")}catch{i=!1}return e.remove(),i}}
function MR({value:o,run:e,reduced:i}){const s=o.match(/^([^\d]*)([\d.]+)(.*)$/),[l,u]=ve.useState(o);return ve.useEffect(()=>{if(!s||!e||i){u(o);return}const[,h,d,p]=s,m=parseFloat(d),v=d.includes(".")?d.split(".")[1].length:0,S=performance.now()+420;let A=0;const M=R=>{const D=Er((R-S)/900,0,1),y=1-Math.pow(1-D,3);u(`${h}${(m*y).toFixed(v)}${p}`),D<1&&(A=requestAnimationFrame(M))};return A=requestAnimationFrame(M),()=>cancelAnimationFrame(A)},[o,e,i]),xt.jsx(xt.Fragment,{children:l})}

function ER(){
  const o=ve.useRef(null),e=ve.useRef(null),i=ve.useRef(null),s=ve.useRef(null),l=ve.useRef(null),u=ve.useRef(null),h=ve.useRef(null),d=ve.useRef([]),p=ve.useRef({id:-1,x:0,y:0,moved:!1}),m=ve.useRef(0),v=ve.useRef(0),extProgress=ve.useRef(0),snapTimer=ve.useRef(0),labCfg=ve.useRef({...(typeof window<"u"&&window.__VORTEX_CONFIG__||{})});
  const[S,A,setThemeDirect]=AR(),M=S==="dark",R=ax("(prefers-reduced-motion: reduce)"),[D,y]=ve.useState(0),[x,G]=ve.useState(null),[P,L]=ve.useState(0),[j,N]=ve.useState(-1),[F,X]=ve.useState(!1),[U,w]=ve.useState(!1),[V,ot]=ve.useState(!1),[tt,lt]=ve.useState(!1),[vt,B]=ve.useState(null);
  const setThemeRef=ve.useRef(setThemeDirect);
  setThemeRef.current=setThemeDirect;

  const applyDomPalette=ve.useCallback((themeVal,cfgObj)=>{
    const el=o.current;if(!el)return;
    const isD=themeVal==="dark",pid=cfgObj?.paletteId;
    if(pid==="editorial"){
      el.style.setProperty("--bg",isD?"#1f1d1b":"#faf9f6");
      el.style.setProperty("--fg",isD?"#faf9f6":"#2e2b28");
      el.style.setProperty("--soft",isD?"rgba(250,249,246,.78)":"rgba(46,43,40,.76)");
      el.style.setProperty("--mute",isD?"rgba(250,249,246,.80)":"rgba(46,43,40,.74)");
      el.style.setProperty("--line",isD?"rgba(250,249,246,.14)":"rgba(46,43,40,.14)");
      el.style.setProperty("--glass",isD?"rgba(38,34,32,.92)":"rgba(237,234,230,.92)");
      el.style.setProperty("--glass-h",isD?"rgba(48,43,40,.98)":"rgba(250,249,246,.98)");
    }else{
      ["--bg","--fg","--soft","--mute","--line","--glass","--glass-h"].forEach(k=>el.style.removeProperty(k));
    }
  },[]);

  const W=ve.useCallback(()=>Er(extProgress.current,0,1)*(Dn-1),[]);
  const mt=ve.useCallback((C,St="smooth")=>{
    clearTimeout(snapTimer.current);
    const targetIdx=Er(C,0,Dn-1);
    extProgress.current=Dn>1?targetIdx/(Dn-1):0;
    h.current?.setTarget(targetIdx);
    if(typeof window.__SCROLL_TO_VORTEX_INDEX__==="function"){
      window.__SCROLL_TO_VORTEX_INDEX__(targetIdx,R?"auto":St);
    }
  },[R]);

  ve.useEffect(()=>{
    window.__VORTEX_SET_PORTAL_VISIBLE__=vis=>{
      h.current?.setPortalVisible(Boolean(vis));
    };
    window.__VORTEX_SET_SCROLL_PROGRESS__=pVal=>{
      const cl=Er(Number(pVal)||0,0,1);
      extProgress.current=cl;
      if(cl>0.03)lt(!0);
      const t=cl*(Dn-1);
      h.current?.setTarget(t);
      if(window.__VORTEX_STAGE__){
        window.__VORTEX_STAGE__.target=t;
      }
      clearTimeout(snapTimer.current);
      snapTimer.current=window.setTimeout(()=>{
        const snapped=Math.round(t);
        const snapRatio=Dn>1?snapped/(Dn-1):0;
        extProgress.current=snapRatio;
        h.current?.setTarget(snapped);
        if(window.__VORTEX_STAGE__){
          window.__VORTEX_STAGE__.target=snapped;
        }
      },140);
    };
    return()=>{clearTimeout(snapTimer.current);delete window.__VORTEX_SET_SCROLL_PROGRESS__;delete window.__VORTEX_SET_PORTAL_VISIBLE__};
  },[]);

  ve.useEffect(()=>{
    const C=i.current;
    d.current=ni.map(Dt=>Rv(Dt,null));
    let St=null;
    try{
      St=new SR(C,{
        canvases:d.current,
        colors:ni.map(Dt=>Dt.color),
        dark:document.querySelector(".vx")?.getAttribute("data-theme")==="dark",
        reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,
        onFrame:(Dt,visCount,metrics)=>{
          u.current&&(u.current.style.transform=`scaleX(${Er(Dt/(Dn-1),0,1)})`);
          const ae=R0(Math.round(Er(Dt,0,Dn-1)));
          ae!==m.current&&(m.current=ae,y(ae));
          if(window.__VORTEX_STAGE__){
            window.__VORTEX_STAGE__.disp=Dt;
            window.__VORTEX_STAGE__.activeIndex=ae;
            if(typeof visCount==="number")window.__VORTEX_STAGE__.visibleCardsCount=visCount;
            if(metrics){
              window.__VORTEX_STAGE__.warp=metrics.warp;
              window.__VORTEX_STAGE__.maxBendK=metrics.maxBendK;
              window.__VORTEX_STAGE__.hoveredScale=metrics.hoveredScale;
              window.__VORTEX_STAGE__.openBendK=metrics.openBendK;
              window.__VORTEX_STAGE__.openCardCamQuatDot=metrics.openCardCamQuatDot;
              if(typeof metrics.videoTextureCount==="number")window.__VORTEX_STAGE__.videoTextureCount=metrics.videoTextureCount;if(metrics.stats)window.__VORTEX_STAGE__.stats=metrics.stats;
            }
          }
        }
      });
      h.current=St;
      St.setSlot(s.current);
      St.setTarget(W());
    }catch{St=null}

    let Qt=!1;
    const fe=Promise.all([
      document.fonts.load('400 64px "Instrument Serif"'),
      document.fonts.load('400 32px "Manrope"'),
      document.fonts.load('italic 400 32px "Spectral"')
    ]).catch(()=>{});

    ni.forEach((Dt,ae)=>{
      const jt=new Image;
      jt.decoding="async";
      jt.src=Dt.img;
      Promise.all([jt.decode().catch(()=>{}),fe]).then(()=>{
        Qt||(Rv(Dt,jt,d.current[ae]),St?.refresh(ae),St||B(d.current.map(se=>se.toDataURL("image/webp",.8))));
      });
    });
    St||B(d.current.map(Dt=>Dt.toDataURL("image/webp",.8)));

    window.__VORTEX_STAGE__={
      ready:true,
      webglReady:Boolean(St),
      count:Dn,
      visibleCardsCount:0,
      videoTextureCount:0,
      warp:St?St.warp:0,
      maxBendK:0,
      hoveredScale:1,
      openBendK:null,
      openCardCamQuatDot:null,
      activeIndex:m.current,
      openCaseIndex:null,
      indexDrawerOpen:false,
      contactOpen:false,
      theme:S,
      target:W(),
      disp:St?St.disp:0,
      projects:ni.map(it=>({brand:it.brand,title:it.title,layout:it.layout}))
    };

    window.__VORTEX_LAB_API__={
      getState:()=>({...labCfg.current,theme:document.querySelector(".vx")?.getAttribute("data-theme")||S}),
      setVisualConfig:(partial={})=>{
        labCfg.current={...labCfg.current,...partial};
        if(partial.theme==="light"||partial.theme==="dark"){setThemeRef.current?.(partial.theme);}
        St?.setVisualConfig(labCfg.current);
        applyDomPalette(partial.theme||document.querySelector(".vx")?.getAttribute("data-theme")||S,labCfg.current);
      },
      setSlotMedia:(idx,opts)=>St?.setSlotMedia(idx,opts),
      openCase:(idx=0)=>{const cIdx=R0(idx);G(cIdx);L(cIdx);N(-1);X(!1);w(!1);St?.setHover(-1);St?.open(cIdx);},
      closeCase:()=>{G(null);St?.open(null);},
      scrollTo:(idx=0)=>{const t=Er(idx,0,Dn-1);extProgress.current=Dn>1?t/(Dn-1):0;St?.setTarget(t);}
    };

    if(typeof window.__ON_VORTEX_LAB_READY__==="function"){
      window.__ON_VORTEX_LAB_READY__(window.__VORTEX_LAB_API__);
    }else if(labCfg.current?.mediaMode&&labCfg.current.mediaMode!=="typographic"){
      ["./assets/_astro/evo-money-thumbnail-16-9.B00Lym5-_qy4LO.webp","./assets/_astro/plant-tag-thumbnail-16-9.CEaBMfaz_Z64N3z.webp","./assets/_astro/swisshaus-thumbnail-16-9.Dl-P9oLP_Z1jbLrY.webp","./assets/_astro/betahaus-thumbnail-16-9.ZH-WOOsP_GLeLu.webp","./assets/_astro/product-design.DfgsIgHZ_2ep3iR.webp","./assets/_astro/digital-experiences.DDLaUBVQ_Z19kMkW.webp","./assets/_astro/art-direction.DvxnZOBk_UzEGf.webp","./assets/_astro/development.DAJZlvuy_ZLxwRa.webp"].forEach((img,idx)=>St?.setSlotMedia(idx,{imageUrl:img,motion:!0,aspect:16/10}));
    }
    if(labCfg.current?.forcePortalVisible)St?.setPortalVisible(true);

    return()=>{Qt=!0,delete window.__VORTEX_LAB_API__,St?.dispose(),h.current=null};
  },[W,applyDomPalette]);

  ve.useEffect(()=>{
    applyDomPalette(S,labCfg.current);
  },[S,applyDomPalette]);

  ve.useEffect(()=>{
    if(!labCfg.current?.standaloneWheel)return;
    const hostEl=e.current;if(!hostEl)return;
    const onWheel=ev=>{
      if(x!==null||F||ev.target?.closest?.(".vx-panel, .vx-list, [data-vx-lab-hud]"))return;
      ev.preventDefault();
      const cur=h.current?.target??0;
      const nxt=Er(cur+ev.deltaY*0.0045,0,Dn-1);
      extProgress.current=Dn>1?nxt/(Dn-1):0;
      h.current?.setTarget(nxt);
      lt(!0);
    };
    hostEl.addEventListener("wheel",onWheel,{passive:false});
    return()=>hostEl.removeEventListener("wheel",onWheel);
  },[x,F]);

  ve.useEffect(()=>{
    if(window.__VORTEX_STAGE__){
      window.__VORTEX_STAGE__.activeIndex=D;
      window.__VORTEX_STAGE__.openCaseIndex=x;
      window.__VORTEX_STAGE__.indexDrawerOpen=F;
      window.__VORTEX_STAGE__.contactOpen=U;
      window.__VORTEX_STAGE__.theme=S;
      window.__VORTEX_STAGE__.target=extProgress.current*(Dn-1);
    }
  },[D,x,F,U,S]);

  ve.useEffect(()=>h.current?.setTheme(M),[M]);
  ve.useEffect(()=>h.current?.setReduced(R),[R]);

  ve.useEffect(()=>{
    window.dispatchEvent(new CustomEvent("vortex-scroll-lock",{detail:x!==null||F}));
    if(x===null&&!F)return;
    const C=St=>{
      if(!St.target?.closest(".vx-panel, .vx-list")){
        St.preventDefault();
        St.stopPropagation();
      }
    };
    addEventListener("wheel",C,{capture:true,passive:false});
    addEventListener("touchmove",C,{capture:true,passive:false});
    return()=>{
      removeEventListener("wheel",C,{capture:true});
      removeEventListener("touchmove",C,{capture:true});
    };
  },[x,F]);

  const Mt=ve.useCallback(C=>{
    G(C);L(C);N(-1);X(!1);w(!1);
    h.current?.setHover(-1);
    h.current?.open(C);
    mt(C,"instant");
  },[mt]);

  const z=ve.useCallback(()=>{
    G(null);
    h.current?.open(null);
    i.current?.focus({preventScroll:true});
  },[]);

  const $=C=>{x!==null?Mt(R0(x+C)):mt(Er(D+C,0,Dn-1))};

  ve.useEffect(()=>{
    const C=St=>{St.key==="Escape"&&(x!==null&&z(),X(!1),w(!1))};
    return addEventListener("keydown",C),()=>removeEventListener("keydown",C);
  },[x,z]);

  ve.useEffect(()=>{
    if(j<0||x!==null)return;
    let C=0;
    const St={x:0,y:0,tx:0,ty:0},Qt=Dt=>{St.tx=Dt.clientX,St.ty=Dt.clientY},fe=()=>{
      St.x+=(St.tx-St.x)*.22;St.y+=(St.ty-St.y)*.22;
      l.current&&(l.current.style.transform=`translate3d(${St.x}px, ${St.y}px, 0)`);
      C=requestAnimationFrame(fe);
    };
    return addEventListener("pointermove",Qt,{passive:true}),C=requestAnimationFrame(fe),()=>{removeEventListener("pointermove",Qt),cancelAnimationFrame(C)};
  },[j,x]);

  const Et=C=>{
    const St=e.current.getBoundingClientRect();
    h.current?.setPointer((C.clientX-St.left)/St.width*2-1,-((C.clientY-St.top)/St.height*2-1));
  };
  const Q=C=>{
    p.current={id:C.pointerId,x:C.clientX,y:C.clientY,moved:!1};
    C.pointerType==="mouse"&&C.currentTarget.setPointerCapture(C.pointerId);
  };
  const ft=C=>{
    const St=p.current;
    if(St.id===C.pointerId&&C.buttons&&C.pointerType==="mouse"){
      const fe=C.clientX-St.x,Dt=C.clientY-St.y;
      !St.moved&&Math.hypot(fe,Dt)>5&&(St.moved=!0);
      if(St.moved){
        clearTimeout(snapTimer.current);
        const deltaStep=-(Dt*2.2+fe*1.4)*0.0025;
        extProgress.current=Er(extProgress.current+deltaStep,0,1);
        const targetIdx=extProgress.current*(Dn-1);
        h.current?.setTarget(targetIdx);
        lt(!0);
        if(typeof window.__SCROLL_TO_VORTEX_INDEX__==="function"){
          window.__SCROLL_TO_VORTEX_INDEX__(targetIdx,"instant");
        }
        St.x=C.clientX;St.y=C.clientY;
      }
      return;
    }
    if(C.pointerType!=="mouse"||x!==null)return;
    const hitMesh=h.current?.pick(C.clientX,C.clientY)??-1;
    const hitProj=hitMesh>=0?(h.current?.getProjectIndex(hitMesh)??-1):-1;
    h.current?.setHover(hitMesh);
    hitProj!==j&&N(hitProj);
  };
  const Ct=C=>{
    const St=p.current;
    if(St.id!==C.pointerId||(p.current.id=-1,St.moved))return;
    const hitMesh=h.current?.pick(C.clientX,C.clientY)??-1;
    const hitProj=hitMesh>=0?(h.current?.getProjectIndex(hitMesh)??-1):-1;
    hitProj>=0&&Mt(hitProj);
  };
  const Tt=()=>{N(-1),h.current?.setHover(-1),h.current?.setPointer(0,0),h.current?.pointerLeave?.()};
  const Bt=C=>{
    const St=C.key;
    if(["ArrowDown","ArrowRight","PageDown"].includes(St))$(1);
    else if(["ArrowUp","ArrowLeft","PageUp"].includes(St))$(-1);
    else if(St==="Home")mt(0);
    else if(St==="End")mt(Dn-1);
    else if(St==="Enter"||St===" ")Mt(D);
    else return;
    C.preventDefault();
  };
  const Zt=C=>{
    if(C.key==="ArrowRight"||C.key==="ArrowDown")$(1);
    else if(C.key==="ArrowLeft"||C.key==="ArrowUp")$(-1);
    else return;
    C.preventDefault();
  };
  const _t=async()=>{await yR(bv)&&(ot(!0),clearTimeout(v.current),v.current=window.setTimeout(()=>ot(!1),1800))};

  const Se=ni[P],ze=ni[D],ce=x!==null;

  return xt.jsx("main",{className:`vx${ce?" is-case":""}${F?" is-index":""}`,"data-theme":S,ref:o,style:{"--n":Dn},onKeyDown:ce?Zt:void 0,children:xt.jsxs("div",{className:"vx-pin",ref:e,onPointerMove:Et,children:[
    xt.jsx("div",{className:`vx-stage${j>=0?" is-hover":""}`,ref:i,tabIndex:0,role:"group","aria-roledescription":"carrossel","aria-label":`${Dn} projetos. Role ou use as setas do teclado para navegar, Enter para abrir o projeto em destaque.`,onPointerDown:Q,onPointerMove:ft,onPointerUp:Ct,onPointerLeave:Tt,onKeyDown:Bt,children:vt&&xt.jsx("ul",{className:"vx-flat",children:ni.map((C,St)=>xt.jsx("li",{children:xt.jsx("button",{type:"button",onClick:()=>Mt(St),"aria-label":`Abrir ${C.brand}, ${C.title}`,children:xt.jsx("img",{src:vt[St],alt:""})})},C.brand))})}),
    xt.jsxs("header",{className:"vx-top",children:[
      xt.jsxs("a",{className:"vx-mark",href:"#site-top",onClick:ev=>{ev.preventDefault();if(typeof window.__EXIT_VORTEX_TO_START__==="function")window.__EXIT_VORTEX_TO_START__();else window.scrollTo({top:0,behavior:"smooth"});},"aria-label":`${Tv}, início`,children:[Tv,xt.jsx("sup",{children:"®"})]}),
      xt.jsx("p",{className:"vx-tag",children:OA}),
      xt.jsxs("nav",{className:"vx-nav","aria-label":"Controles do portfólio",children:[
        xt.jsx("button",{type:"button",className:"vx-btn vx-theme",onClick:A,"aria-label":M?"Alternar para modo claro":"Alternar para modo escuro","aria-pressed":M,children:xt.jsxs("svg",{viewBox:"0 0 20 20","aria-hidden":"true",children:[xt.jsxs("g",{className:"vx-sun",children:[xt.jsx("circle",{cx:"10",cy:"10",r:"3.6"}),xt.jsx("path",{d:"M10 2.2v2M10 15.8v2M2.2 10h2M15.8 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M4.5 15.5l1.4-1.4M14.1 5.9l1.4-1.4"})]}),xt.jsx("path",{className:"vx-moon",d:"M15.6 12.4A6.2 6.2 0 0 1 7.6 4.4a6.2 6.2 0 1 0 8 8Z"})]})}),
        xt.jsxs("button",{type:"button",className:"vx-btn","aria-expanded":F,onClick:()=>{X(C=>!C),w(!1)},children:["Índice ",xt.jsx("sup",{children:Dn})]}),
        xt.jsxs("div",{className:"vx-pop-wrap",children:[
          xt.jsx("button",{type:"button",className:"vx-btn","aria-expanded":U,"aria-controls":"vx-contact",onClick:()=>{w(C=>!C),X(!1)},children:"Contato"}),
          xt.jsxs("div",{id:"vx-contact",className:`vx-pop${U?" is-open":""}`,role:"dialog","aria-label":"Contato",inert:!U,children:[
            xt.jsx("p",{className:"vx-pop-about",children:PA}),
            xt.jsxs("button",{type:"button",className:`vx-copy${V?" is-done":""}`,onClick:_t,children:[xt.jsx("span",{children:bv}),xt.jsxs("svg",{viewBox:"0 0 20 20","aria-hidden":"true",children:[xt.jsx("rect",{className:"vx-copy-a",x:"6.5",y:"6.5",width:"9",height:"9",rx:"2"}),xt.jsx("path",{className:"vx-copy-a",d:"M4 12.5V5.5A1.5 1.5 0 0 1 5.5 4h7"}),xt.jsx("path",{className:"vx-copy-b",d:"M4.5 10.5 8 14l7.5-8"})]})]}),
            xt.jsx("span",{className:"vx-sr","aria-live":"polite",children:V?"E-mail copiado":""}),
            xt.jsx("ul",{className:"vx-pop-links",children:BA.map(([C,St])=>xt.jsx("li",{children:xt.jsx("a",{href:St,target:"_blank",rel:"noreferrer",children:C})},C))})
          ]})
        ]})
      ]})
    ]}),
    xt.jsxs("div",{className:"vx-cap","aria-live":"polite",children:[
      xt.jsxs("p",{className:"vx-cap-k",children:[
        xt.jsx("span",{className:"vx-roll","aria-hidden":"true",children:xt.jsx("span",{className:"vx-roll-strip",style:{transform:`translateY(${-D*1.3}em)`},children:ni.map((C,St)=>xt.jsx("span",{children:Oo(St+1)},St))})}),
        xt.jsxs("span",{className:"vx-cap-of","aria-hidden":"true",children:["/ ",Oo(Dn)]}),
        xt.jsxs("span",{className:"vx-sr",children:["Projeto ",D+1," de ",Dn,": ",ze.brand,", ",ze.title,", ",ze.year]})
      ]}),
      xt.jsx("div",{className:"vx-cap-stack","aria-hidden":"true",children:ni.map((C,St)=>xt.jsxs("div",{className:`vx-cap-item${St===D?" is-cur":St<D?" is-past":""}`,children:[
        xt.jsxs("h2",{className:"vx-cap-brand",children:[xt.jsx("i",{style:{background:C.color}}),C.brand]}),
        xt.jsxs("p",{className:"vx-cap-line",children:[C.title," ",xt.jsxs("span",{children:["· ",C.channels," · ",C.year]})]})
      ]},C.brand))}),
      xt.jsxs("p",{className:`vx-hint${tt?" is-gone":""}`,children:[xt.jsx("span",{className:"vx-hint-line","aria-hidden":"true"}),"Role para navegar · clique em uma folha para abrir"]})
    ]}),
    xt.jsxs("div",{className:"vx-meter",children:[
      xt.jsx("ol",{className:"vx-ticks",children:ni.map((C,St)=>xt.jsx("li",{children:xt.jsx("button",{type:"button",className:"vx-tick",style:{"--c":C.color},"aria-label":`${C.brand}, ${C.title}`,"aria-current":St===D?"true":void 0,onClick:()=>mt(St),children:xt.jsx("span",{className:"vx-tick-tip",children:C.brand})})},C.brand))}),
      xt.jsx("span",{className:"vx-bar","aria-hidden":"true",children:xt.jsx("span",{ref:u})})
    ]}),
    xt.jsx("div",{className:`vx-cursor${j>=0&&!ce?" is-on":""}`,"aria-hidden":"true",children:xt.jsx("div",{ref:l,className:"vx-cursor-pos",children:xt.jsxs("span",{className:"vx-cursor-pill",children:[xt.jsx("i",{style:{background:ni[Math.max(0,j)].color}}),ni[Math.max(0,j)].brand,xt.jsx("b",{children:"Ver"})]})})}),
    xt.jsxs("section",{className:`vx-case${ce?" is-open":""}`,"data-lenis-prevent":"",role:"dialog","aria-modal":"true","aria-labelledby":"vx-case-title","aria-hidden":!ce,inert:!ce,onClick:C=>{C.target===C.currentTarget&&z()},children:[
      xt.jsx("div",{className:"vx-slot",ref:s,children:vt&&xt.jsx("img",{src:vt[P],alt:""})}),
      xt.jsxs("article",{className:"vx-panel",style:{"--c":Se.color},children:[
        xt.jsxs("p",{className:"vx-k",style:{"--i":0},children:[xt.jsx("i",{})," Estudo ",Oo(P+1)," / ",Oo(Dn)," · ",Se.year]}),
        xt.jsx("h2",{id:"vx-case-title",className:"vx-h",style:{"--i":1},children:Se.brand}),
        xt.jsx("p",{className:"vx-t",style:{"--i":2},children:Se.title}),
        xt.jsx("p",{className:"vx-p",style:{"--i":3},children:Se.text}),
        xt.jsx("ul",{className:"vx-stats",style:{"--i":4},children:Se.stats.map(([C,St])=>xt.jsxs("li",{children:[xt.jsx("strong",{children:xt.jsx(MR,{value:C,run:ce,reduced:R})}),xt.jsx("span",{children:St})]},St))}),
        xt.jsxs("dl",{className:"vx-dl",style:{"--i":5},children:[
          xt.jsxs("div",{children:[xt.jsx("dt",{children:"Função"}),xt.jsx("dd",{children:Se.role})]}),
          xt.jsxs("div",{children:[xt.jsx("dt",{children:"Stack"}),xt.jsx("dd",{children:Se.channels})]})
        ]}),
        xt.jsxs("div",{className:"vx-acts",style:{"--i":6},children:[
          xt.jsxs("a",{className:"vx-cta",href:"#contact",onClick:ev=>{ev.preventDefault();z();if(typeof window.__EXIT_VORTEX_TO_CONTACT__==="function")window.__EXIT_VORTEX_TO_CONTACT__();},children:["Estudo completo",xt.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:xt.jsx("path",{d:"M5 11 11 5M6 5h5v5"})})]}),
          xt.jsxs("div",{className:"vx-pager",children:[
            xt.jsx("button",{type:"button",className:"vx-round","aria-label":"Projeto anterior",onClick:()=>$(-1),children:xt.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:xt.jsx("path",{d:"M10 3.5 5.5 8l4.5 4.5"})})}),
            xt.jsx("button",{type:"button",className:"vx-round","aria-label":"Próximo projeto",onClick:()=>$(1),children:xt.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:xt.jsx("path",{d:"M6 3.5 10.5 8 6 12.5"})})})
          ]})
        ]})
      ]},P),
      xt.jsx("button",{type:"button",className:"vx-close","aria-label":"Fechar estudo",onClick:z,children:xt.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:xt.jsx("path",{d:"M4 4l8 8M12 4l-8 8"})})})
    ]}),
    xt.jsx("div",{className:`vx-index${F?" is-open":""}`,"data-lenis-prevent":"",role:"dialog","aria-label":"Todos os projetos",inert:!F,children:xt.jsx("ol",{className:"vx-list",children:ni.map((C,St)=>xt.jsx("li",{style:{"--i":St},children:xt.jsxs("button",{type:"button",className:St===D?"is-cur":void 0,onClick:()=>Mt(St),onPointerEnter:()=>mt(St),onFocus:()=>mt(St),children:[
      xt.jsx("span",{className:"vx-list-n",children:Oo(St+1)}),
      xt.jsx("i",{style:{background:C.color}}),
      xt.jsx("span",{className:"vx-list-b",children:C.brand}),
      xt.jsx("span",{className:"vx-list-t",children:C.title}),
      xt.jsx("span",{className:"vx-list-y",children:C.year})
    ]})},C.brand))})})
  ]})});
}

const mountNode = document.getElementById("vortex-root") || document.getElementById("root");
if (mountNode) {
  let mounted = false;
  const startVortex = () => {
    if (mounted) return;
    mounted = true;
    const boot = () => SA.createRoot(mountNode).render(xt.jsx(ve.StrictMode, { children: xt.jsx(ER, {}) }));
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(boot, { timeout: 600 });
    } else {
      window.setTimeout(boot, 80);
    }
  };
  if (window.__HERO_SETTLED__ || window.__VORTEX_CONFIG__?.forcePortalVisible) {
    startVortex();
  } else {
    window.addEventListener("portfolio:hero-settled", startVortex, { once: true });
    // Immediate boot if user scrolls straight toward portal before Hero settles
    const onEarlyScroll = () => {
      if (window.scrollY > 400) {
        window.removeEventListener("scroll", onEarlyScroll);
        startVortex();
      }
    };
    window.addEventListener("scroll", onEarlyScroll, { passive: true });
  }
}
