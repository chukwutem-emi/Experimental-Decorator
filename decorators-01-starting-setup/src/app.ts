function Logger(logString: string) {
    return function(constructor: Function) {
        console.log(logString)
        console.log(constructor)
    }
}

function WithTemplate(template: string, hookId: string) {
    return function<T extends {new(...args: any[]): {name: string}}>(originalConstructor: T) {
        //  Returning (and changing) a Class in a Class Decorator
        return class extends originalConstructor {
            constructor(..._: any[]) {
                super();
                console.log("Rendering template")
                const hookEl = document.getElementById(hookId);
                if (hookEl) {
                    hookEl.innerHTML = template;
                    hookEl.querySelector("h1")!.textContent = this.name;
                }
            }
        }
    }
}

@Logger("Logging-Person")
@WithTemplate("<h1>My Person Object</h1>", "app")
class Person {
    name = "max";

    constructor() {
        console.log("Creating person object....");
    }
};

const person = new Person()
console.log(person); 

// property decorator ===> it takes two parameters

function Log(target: any, propertyName: string | symbol) {
    console.log("Property decorator");
    console.log(target, propertyName);
};

// Accessor decorators ==> it receive three arguments 

function log2(target: any, name: string, descriptor: PropertyDescriptor) {
    console.log("Accessor decorator");
    console.log(target);
    console.log(name);
    console.log(descriptor);
}

// method decorator ===> It receives three argument 

function Log3(target: any, name: string | symbol, descriptor: PropertyDescriptor) {
    console.log("method decorator");
    console.log(target);
    console.log(name);
    console.log(descriptor);
}

// Parameter decorator ===> It takes three arguments

function Log4(target: any, name: string | symbol, position: number) {
    console.log("parameter decorator");
    console.log(target);
    console.log(name);
    console.log(position);
}
class Product {
    @Log
    title: string;
    private _price: number;

    @log2
    set price(val: number) {
        if (val > 0) {
            this._price = val;
        } else {
            throw new Error("Invalid price - should be positive.")
        }
    }
    constructor(t: string, p: number) {
        this.title = t;
        this._price = p;
    }

    @Log3
    getPriceWithTax(@Log4 tax: number) {
        return this._price * (1 + tax)
    }
}

//  Example: Creating an "AutoBind" Decorator

function AutoBind(_: any, _2: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    const adjDescriptor: PropertyDescriptor = {
        configurable: true,
        enumerable: false,
        get() {
            const boundFn = originalMethod.bind(this);
            return boundFn;
        }
    };
    return adjDescriptor;
}
class Printer {
    message = "This works!";

    @AutoBind
    showMessage() {
        console.log(this.message);
    }
}
const p = new Printer();

const button = document.querySelector("button")!;
button.addEventListener("click", p.showMessage);

// Validation with Decorators
interface ValidatorConfig {
    [property: string]: {
        [validateAbleProp: string]: string[]  // ["required", "positive"]
    }
}
const registeredValidators: ValidatorConfig = {}

function Required(target: any, propName: string) {
    registeredValidators[target.constructor.name] = {
        [propName]: ["required"]
    }
};

function PositiveNumber(target: any, propName: string) {
    registeredValidators[target.constructor.name] = {
        ...registeredValidators[target.constructor.name],
        [propName]: ["positive"]
    }
};

function Validate(obj: any) {
    const objValidatorConfig = registeredValidators[obj.constructor.name]
    if (!objValidatorConfig) {
        return true;
    }
    let isValid = true;
    for (const prop in objValidatorConfig) {
        for (const validator of objValidatorConfig[prop]) {
            switch (validator) {
                case "required":
                    isValid = isValid && !!obj[prop];
                    break
                case "positive":
                    isValid = isValid && obj[prop] > 0;
            }
        }
    }
    return isValid;
}
class Course {
    @Required
    title: string;
    @PositiveNumber
    price: number;

    constructor(t: string, p: number) {
        this.title = t;
        this.price = p;
    }
}

const courseForm = document.querySelector("form")!;

courseForm?.addEventListener("submit", event => {
    event.preventDefault();
    const titleEl = document.getElementById("title") as HTMLInputElement;
    const priceEL = document.getElementById("price") as HTMLInputElement;

    const title = titleEl.value;
    const price = +priceEL.value;

    const createdCourse = new Course(title, price);
    if (!Validate(createdCourse)) {
        alert("Invalid input, please try again!");
    }
    console.log(createdCourse);
})
