/* dc-lite: a tiny renderer for the Lakota mock-up pages, so they run on their own (e.g. in a Wix "Embed HTML" box). */
(function(){
  function get(ctx,path){path=path.trim();
    if(path==='true')return true;if(path==='false')return false;
    var parts=path.split('.'),v=ctx;for(var i=0;i<parts.length;i++){if(v==null)return undefined;v=v[parts[i]];}return v;}
  var HOLE=/\{\{([^}]+)\}\}/g, ONLY=/^\s*\{\{([^}]+)\}\}\s*$/;
  function interp(str,ctx){return str.replace(HOLE,function(_,p){var v=get(ctx,p);return v==null?'':String(v);});}
  function build(node,ctx,out){
    if(node.nodeType===3){out.push(document.createTextNode(interp(node.nodeValue,ctx)));return;}
    if(node.nodeType!==1)return;
    var tag=node.localName;
    if(tag==='sc-if'){var m=(node.getAttribute('value')||'').match(ONLY);if(m&&get(ctx,m[1]))kids(node,ctx,out);return;}
    if(tag==='sc-for'){var lm=(node.getAttribute('list')||'').match(ONLY),as=node.getAttribute('as')||'item',list=lm?get(ctx,lm[1]):null;
      if(list&&list.length)for(var i=0;i<list.length;i++){var c=Object.create(ctx);c[as]=list[i];kids(node,c,out);}return;}
    var el=document.createElementNS(node.namespaceURI,node.localName);
    for(var a=0;a<node.attributes.length;a++){var at=node.attributes[a],n=at.name;
      if(n.indexOf('hint-')===0)continue;
      var om=at.value.match(ONLY);
      if(/^on[A-Za-z]/.test(n)&&om){el['_dc_'+n.slice(2).toLowerCase()]=get(ctx,om[1]);continue;}
      if(om){var v=get(ctx,om[1]);if(v===false||v==null)continue;el.setAttribute(n,v===true?'':String(v));}
      else el.setAttribute(n,interp(at.value,ctx));}
    var sub=[];kids(node,ctx,sub);for(var k=0;k<sub.length;k++)el.appendChild(sub[k]);out.push(el);}
  function kids(node,ctx,out){var src=node.localName==='template'?node.content:node;for(var c=src.firstChild;c;c=c.nextSibling)build(c,ctx,out);}
  var EV=['click','change','input','submit'];
  function wire(el){EV.forEach(function(e){if(el['_dc_'+e]&&!el['_dcw_'+e]){el['_dcw_'+e]=1;el.addEventListener(e,function(ev){var f=el['_dc_'+e];if(typeof f==='function'){if(e==='submit')ev.preventDefault();f(ev);}});}});}
  function morph(parent,news){
    var old=Array.prototype.slice.call(parent.childNodes);
    for(var i=0;i<news.length;i++){var n=news[i],o=old[i];
      if(o&&o.nodeType===n.nodeType&&(n.nodeType===3||(o.tagName===n.tagName&&o.namespaceURI===n.namespaceURI))){
        if(n.nodeType===3){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;continue;}
        if(o.hasAttribute('data-ready'))continue; /* a running slideshow looks after its own photos */
        for(var a=o.attributes.length-1;a>=0;a--){var an=o.attributes[a].name;if(!n.hasAttribute(an))o.removeAttribute(an);}
        for(var b=0;b<n.attributes.length;b++){var at=n.attributes[b];if(o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value);}
        EV.forEach(function(e){o['_dc_'+e]=n['_dc_'+e];});wire(o);
        morph(o,Array.prototype.slice.call(n.childNodes));
      }else{if(o)parent.replaceChild(n,o);else parent.appendChild(n);deep(n);}
    }
    for(var j=news.length;j<old.length;j++)parent.removeChild(old[j]);}
  function deep(n){if(n.nodeType!==1)return;wire(n);for(var c=n.firstChild;c;c=c.nextSibling)deep(c);}
  window.DCLogic=function DCLogic(props){this.props=props||{};this.state={};};
  DCLogic.prototype.setState=function(o){if(typeof o==='function')o=o(this.state);this.state=Object.assign({},this.state,o||{});if(this.__r)this.__r();};
  window.dcMount=function(root,tplId,Comp){
    var tpl=document.getElementById(tplId),c=new Comp({}),queued=false;
    function render(){queued=false;var out=[];kids(tpl,c.renderVals(),out);morph(root,out);}
    c.__r=function(){if(!queued){queued=true;Promise.resolve().then(render);}};
    render();if(c.componentDidMount)c.componentDidMount();return c;};
})();
