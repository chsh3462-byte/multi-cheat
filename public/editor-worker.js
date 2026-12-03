// Runs only in the opaque-origin sandbox. Sources and input are supplied by the host.
let pendingInput;
const emit = (type, value) => postMessage({type, value});
let messages = 0;
function output(value) {
  if (++messages > 1200) throw Error('출력 한도를 초과했습니다.');
  emit('output', String(value).slice(0,8000));
}
function readInput(prompt='') {
  emit('input',String(prompt));
  return new Promise(resolve => { pendingInput = resolve; });
}
onmessage = async ({data}) => {
  if (data.type === 'stdin') { pendingInput?.(data.value); pendingInput=null; return; }
  if (data.type !== 'start') return;
  const {entry,files} = data;
  try {
    if (entry.endsWith('.py')) {
      Sk.configure({syspath:['.'],__future__:Sk.python3, output, inputfun:readInput, inputfunTakesPrompt:true,
        read(path) {
          const source=files[path.replace(/^(\.\/|src\/lib\/)/,'')] ?? Sk.builtinFiles.files[path];
          if (source===undefined) throw Error('모듈을 찾을 수 없습니다: '+path);
          return source;
        }});
      await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('__main__',false,files[entry],true));
    } else if (/\.(c|cpp|h|hpp)$/.test(entry)) {
      const exit=JSCPP.run(RuntimeProject.prepareCProject(entry,files),data.input||'',{stdio:{write:output},maxTimeout:10000});
      if(exit)throw Error('종료 코드 '+exit);
    } else {
      const format=v=>typeof v==='string'?v:JSON.stringify(v)??String(v);
      const log=(...args)=>output(args.map(format).join(' ')+'\n');
      const console={log,warn:log,error:log,info:log,debug:log};
      const frame=state=>log(JSON.stringify(state));
      const compile=source=>Sucrase.transform(source,{transforms:['imports'],preserveDynamicImport:true}).code;
      const cache=new Map();
      const require=name=>{
        const local=name.replace(/^\.\//,'');const path=Object.hasOwn(files,local)?local:local+'.js';
        if (!Object.hasOwn(files,path)) throw Error('파일을 찾을 수 없습니다: '+path);
        if (cache.has(path)) return cache.get(path).exports;
        const module={exports:{}};cache.set(path,module);
        new Function('module','exports','require','console','frame', compile(files[path]))(module,module.exports,require,console,frame);
        return module.exports;
      };
      const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
      const main={exports:{}};cache.set(entry,main);
      await new AsyncFunction('console','frame','readInput','require','module','exports',compile(files[entry]))(console,frame,readInput,require,main,main.exports);
    }
    emit('done','');
  } catch (error) { emit('error',String(error)); }
};
