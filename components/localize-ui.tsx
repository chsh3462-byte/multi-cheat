import {Children,cloneElement,isValidElement,type ReactNode,type ReactElement} from 'react';
import {translate,type Locale} from '../lib/i18n';
// Localize presentation only. Controlled values, source code, filenames and user names are never changed.
export function localizeUI(node:ReactNode,locale:Locale):ReactNode{
 if(typeof node==='string')return translate(node,locale);
 if(!isValidElement(node))return node;
 const el=node as ReactElement<any>,p=el.props;
 if(p['data-no-i18n'])return el;
 const next:Record<string,unknown>={};
 for(const name of ['aria-label','title','placeholder','detail'])if(typeof p[name]==='string')next[name]=translate(p[name],locale);
 if(el.type==='option'&&p.value===undefined&&typeof p.children==='string')next.value=p.children;
 if(p.children!==undefined)next.children=Children.map(p.children,child=>localizeUI(child,locale));
 return cloneElement(el,next);
}
