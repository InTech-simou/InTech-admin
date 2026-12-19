import { useEffect, useState, type ChangeEvent, type MouseEvent } from 'react';
type Props={files:File[];max:number;onChange:(files:File[])=>void;onError:(error:string)=>void};
export function PhotoField(props:Props){
 const {files,max,onChange,onError}=props;
 const [previews,setPreviews]=useState<string[]>([]);
 const handleFiles=(event:ChangeEvent<HTMLInputElement>)=>{const selected=Array.from(event.target.files||[]);event.target.value='';if(files.length+selected.length>max){onError(`Vous pouvez joindre ${max} photo(s) maximum.`);return;}if(selected.some(file=>file.size>10*1024*1024||!/^image\/(jpeg|png|webp|heic)$/.test(file.type))){onError('Choisissez des images JPG, PNG, WEBP ou HEIC de 10 Mo maximum.');return;}onError('');onChange([...files,...selected]);};
 const handleRemove=(event:MouseEvent<HTMLButtonElement>)=>onChange(files.filter((_,index)=>index!==Number(event.currentTarget.dataset.index)));
 useEffect(()=>{const urls=files.map(file=>URL.createObjectURL(file));setPreviews(urls);return ()=>urls.forEach(url=>URL.revokeObjectURL(url));},[files]);
 return <section className="request-photo-section"><label className="create-request-field">Photos ({files.length}/{max}, facultatives)<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple onChange={handleFiles}/><small>10 Mo maximum par photo.</small></label><div className="request-photo-grid">{files.map((file,index)=><figure key={`${file.name}-${index}`}><img src={previews[index]} alt={`Photo ${index+1} de la demande`}/><figcaption>{file.name}</figcaption><button type="button" className="button subtle" data-index={index} onClick={handleRemove} aria-label={`Retirer la photo ${index+1}`}>Retirer</button></figure>)}</div></section>;
}
