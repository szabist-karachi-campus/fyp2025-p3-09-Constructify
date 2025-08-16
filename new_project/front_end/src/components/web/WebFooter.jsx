import Logo from "../../assets/logo.png";

const WebFooter = () => {
  return (
    <footer className="bg-teal-600 text-white flex px-10 py-10">
      <div className="basis-1/4 flex flex-col px-4">
        <img src={Logo} className="w-full" alt="" />
        <h2>Build Today, Live Tomorrow</h2>
      </div>  
      <div className="basis3/5 flex w-full">
        <div className="basis-2/5">
          <ul className="list-none">
            <li><strong>Constructify Inc .</strong></li>
            <li>Address: 567 Construction Lane1, Build City</li>
            <li>Phone: 111-922-478 & 02135821535-6</li>
            <li>Email: support@constructify.com</li>
           
          </ul>
        </div>
        <div className="basis-1/5">
          <ul className="list-none">
            <li><strong>Quick Links</strong></li>
            <li>Servives</li>
            <li>Portfolio</li>
            <li>Contact Us</li>
           
          </ul>
        </div>
        <div className="basis-1/5">
          <ul className="list-none">
            <li><strong>Support</strong></li>
            <li>Contact us Form</li>
            <li>Customer Support</li>
           
          
          </ul>
        </div>
        <div className="basis-1/5">
          <ul className="list-none">
            <li><strong>Copyright Notice</strong></li>
            <li>© 2024 Constructify Inc. All Rights Reserved.</li>         
          </ul>
        </div>
      </div>
    </footer>
  )
};

export default WebFooter;
