// Helper component for template editable fields
export const createEditableInput = (placeholder: string, fontSize = '16px', multiline = false) => {
  const baseStyles = `
    width: 100%;
    border: none;
    outline: none;
    background: transparent;
    font-family: inherit;
    color: #94A3B8;
    resize: none;
    overflow: hidden;
  `;
  
  if (multiline) {
    return `<textarea 
      placeholder="${placeholder}" 
      style="${baseStyles} font-size: ${fontSize}; min-height: 60px; line-height: 1.6;"
      onfocus="if(this.value===this.placeholder||this.value.includes('___')){this.value='';this.style.color='#1E293B';}" 
      onblur="if(!this.value.trim()){this.value=this.placeholder;this.style.color='#94A3B8';}" 
      oninput="this.style.height='auto';this.style.height=this.scrollHeight+'px';if(this.value){this.style.color='#1E293B';}"
    >${placeholder}</textarea>`;
  }
  
  return `<input 
    type="text" 
    placeholder="${placeholder}"
    value="${placeholder}"
    style="${baseStyles} font-size: ${fontSize};"
    onfocus="if(this.value===this.placeholder||this.value.includes('___')){this.value='';this.style.color='#1E293B';}" 
    onblur="if(!this.value.trim()){this.value=this.placeholder;this.style.color='#94A3B8';}"
    oninput="if(this.value){this.style.color='#1E293B';}"
  />`;
};

export const createMetricInput = (placeholder: string = '___________') => {
  return `<input 
    type="text" 
    placeholder="${placeholder}"
    value="${placeholder}"
    style="width: 100%; border: none; outline: none; background: transparent; font-family: inherit; font-size: 24px; font-weight: 700; color: #94A3B8;"
    onfocus="if(this.value.includes('___')){this.value='';this.style.color='inherit';}" 
    onblur="if(!this.value.trim()){this.value='${placeholder}';this.style.color='#94A3B8';}"
    oninput="if(this.value){this.style.color='inherit';}"
  />`;
};
